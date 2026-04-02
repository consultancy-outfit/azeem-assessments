import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { AgentRecord } from '../common/domain.types';
import { MockDbService } from '../common/services/mock-db.service';
import { estimateTokens } from '../common/utils/token.util';
import { TokensService } from '../tokens/tokens.service';

@Injectable()
export class AgentsService {
  constructor(
    private readonly db: MockDbService,
    private readonly tokensService: TokensService,
  ) {}

  templates() {
    return this.db.getAgentTemplates();
  }

  create(input: {
    sessionId?: string;
    userId?: string | null;
    name?: string;
    modelId?: string;
    systemPrompt?: string;
    tools?: string[];
    memoryType?: string;
  }) {
    if (!input.sessionId) {
      throw new BadRequestException('sessionId is required');
    }

    const agent: AgentRecord = {
      _id: randomUUID(),
      agentId: randomUUID(),
      sessionId: input.sessionId,
      userId: input.userId ?? null,
      name: input.name ?? 'Untitled Agent',
      modelId: input.modelId ?? this.db.getModels()[0]?.modelId ?? 'gpt-4o-mini',
      systemPrompt: input.systemPrompt ?? 'You are a helpful AI assistant.',
      tools: input.tools ?? [],
      memoryType: input.memoryType ?? 'conversation',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.db.saveAgent(agent);
    this.tokensService.track({
      agentName: 'Agents',
      actionType: 'create',
      inputTokens: estimateTokens(agent.systemPrompt),
      outputTokens: estimateTokens(agent.name),
      modelId: agent.modelId,
      sessionId: agent.sessionId,
      userId: agent.userId,
    });

    return agent;
  }

  list(sessionId?: string, userId?: string) {
    return this.db
      .getAgents()
      .filter((agent) => (sessionId ? agent.sessionId === sessionId : true))
      .filter((agent) => (userId ? agent.userId === userId : true));
  }

  update(id: string, input: Partial<AgentRecord>) {
    const agent = this.db.getAgentById(id);
    if (!agent) {
      throw new NotFoundException('Agent not found');
    }

    Object.assign(agent, input, { updatedAt: new Date() });
    this.db.saveAgent(agent);
    return agent;
  }

  remove(id: string) {
    const agent = this.db.getAgentById(id);
    if (!agent) {
      throw new NotFoundException('Agent not found');
    }

    this.db.deleteAgent(id);
    return { success: true };
  }
}
