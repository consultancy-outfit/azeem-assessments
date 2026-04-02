import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { MockDbService } from '../common/services/mock-db.service';
import {
  ModelRecord,
  TokenStatRecord,
} from '../common/domain.types';
import { estimateCost } from '../common/utils/token.util';

@Injectable()
export class TokensService {
  constructor(private readonly db: MockDbService) {}

  track(input: {
    agentName: string;
    actionType: string;
    inputTokens: number;
    outputTokens: number;
    modelId: string;
    sessionId: string;
    userId?: string | null;
  }) {
    const model = this.getModel(input.modelId);
    const totalTokens = input.inputTokens + input.outputTokens;
    const stat: TokenStatRecord = {
      _id: randomUUID(),
      sessionId: input.sessionId,
      userId: input.userId ?? null,
      agentName: input.agentName,
      actionType: input.actionType,
      inputTokens: input.inputTokens,
      outputTokens: input.outputTokens,
      totalTokens,
      estimatedCostUSD: estimateCost(totalTokens, model ?? undefined),
      modelId: input.modelId,
      timestamp: new Date(),
    };

    this.db.addTokenStat(stat);
    const session = this.db.getSessionById(input.sessionId);
    if (session) {
      session.tokenStats.totalUsed += totalTokens;
      session.tokenStats.totalCost += stat.estimatedCostUSD;
      session.updatedAt = new Date();
      this.db.saveSession(session);
    }

    if (input.userId) {
      const user = this.db.getUserById(input.userId);
      if (user) {
        user.tokenStats.totalUsed += totalTokens;
        user.tokenStats.totalCost += stat.estimatedCostUSD;
        user.updatedAt = new Date();
        this.db.saveUser(user);
      }
    }

    return {
      stat,
      sessionTotal: session?.tokenStats ?? { totalUsed: totalTokens, totalCost: stat.estimatedCostUSD },
    };
  }

  getSessionStats(sessionId: string) {
    const stats = this.db.getTokenStats().filter((stat) => stat.sessionId === sessionId);
    const totalTokens = stats.reduce((sum, stat) => sum + stat.totalTokens, 0);
    const totalCost = stats.reduce((sum, stat) => sum + stat.estimatedCostUSD, 0);
    const byAgent = stats.reduce<Record<string, { tokens: number; cost: number; count: number }>>(
      (acc, stat) => {
        const current = acc[stat.agentName] ?? { tokens: 0, cost: 0, count: 0 };
        current.tokens += stat.totalTokens;
        current.cost += stat.estimatedCostUSD;
        current.count += 1;
        acc[stat.agentName] = current;
        return acc;
      },
      {},
    );

    return {
      stats,
      totalTokens,
      totalCost,
      byAgent,
    };
  }

  getUserStats(userId: string) {
    const user = this.db.getUserById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const stats = this.db.getTokenStats().filter((stat) => stat.userId === userId);
    return {
      stats,
      totalTokens: user.tokenStats.totalUsed,
      totalCost: user.tokenStats.totalCost,
      byAgent: stats.reduce<Record<string, { tokens: number; cost: number; count: number }>>(
        (acc, stat) => {
          const current = acc[stat.agentName] ?? { tokens: 0, cost: 0, count: 0 };
          current.tokens += stat.totalTokens;
          current.cost += stat.estimatedCostUSD;
          current.count += 1;
          acc[stat.agentName] = current;
          return acc;
        },
        {},
      ),
    };
  }

  getModel(modelId: string): ModelRecord | null {
    return this.db.getModels().find((model) => model.modelId === modelId) ?? null;
  }
}
