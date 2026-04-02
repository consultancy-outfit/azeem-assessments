import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { MockDbService } from '../common/services/mock-db.service';
import {
  ChatMessageRecord,
  PromptRecord,
  SessionRecord,
} from '../common/domain.types';
import { TokensService } from '../tokens/tokens.service';
import { estimateCost, estimateTokens } from '../common/utils/token.util';

@Injectable()
export class SessionsService {
  constructor(
    private readonly db: MockDbService,
    private readonly tokensService: TokensService,
  ) {}

  initSession(input: {
    sessionId?: string;
    userId?: string | null;
    isGuest?: boolean;
  }) {
    const sessionId = input.sessionId ?? randomUUID();
    const existing = this.db.getSessionById(sessionId);
    if (existing) {
      existing.userId = input.userId ?? existing.userId;
      existing.isGuest = input.isGuest ?? existing.isGuest;
      existing.updatedAt = new Date();
      return this.db.saveSession(existing);
    }

    const now = new Date();
    const session: SessionRecord = {
      _id: randomUUID(),
      sessionId,
      userId: input.userId ?? null,
      isGuest: input.isGuest ?? true,
      chatHistory: [],
      promptHistory: [],
      activeModel: 'gpt-4o-mini',
      modelHistory: ['gpt-4o-mini'],
      expiresAt: new Date(now.getTime() + (input.isGuest === false ? 7 : 1) * 24 * 60 * 60 * 1000),
      createdAt: now,
      updatedAt: now,
      tokenStats: {
        totalUsed: 0,
        totalCost: 0,
      },
    };

    return this.db.saveSession(session);
  }

  getSession(sessionId: string, user: unknown) {
    const session = this.db.getSessionById(sessionId);
    if (!session) {
      throw new NotFoundException('Session not found');
    }

    return {
      session,
      user,
    };
  }

  updateSession(sessionId: string, body: Record<string, unknown>) {
    const session = this.requireSession(sessionId);
    if (Array.isArray(body.chatHistory)) {
      session.chatHistory = body.chatHistory as ChatMessageRecord[];
    }
    if (Array.isArray(body.promptHistory)) {
      session.promptHistory = body.promptHistory as PromptRecord[];
    }
    if (typeof body.activeModel === 'string') {
      session.activeModel = body.activeModel;
      if (!session.modelHistory.includes(body.activeModel)) {
        session.modelHistory.push(body.activeModel);
      }
    }
    session.updatedAt = new Date();
    return this.db.saveSession(session);
  }

  mergeGuestSession(guestSessionId: string, userId: string) {
    const guestSession = this.requireSession(guestSessionId);
    const userSession =
      this.db.getSessions().find((session) => session.userId === userId) ??
      this.initSession({ sessionId: guestSessionId, userId, isGuest: false });

    const mergedHistory = [...userSession.chatHistory, ...guestSession.chatHistory];
    const mergedPrompts = [...userSession.promptHistory, ...guestSession.promptHistory];
    userSession.chatHistory = mergedHistory;
    userSession.promptHistory = mergedPrompts;
    userSession.modelHistory = Array.from(
      new Set([...userSession.modelHistory, ...guestSession.modelHistory]),
    );
    userSession.activeModel = guestSession.activeModel || userSession.activeModel;
    userSession.isGuest = false;
    userSession.userId = userId;
    userSession.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    userSession.updatedAt = new Date();

    this.db.saveSession(userSession);
    return userSession;
  }

  attachUser(sessionId: string, userId: string) {
    const session = this.requireSession(sessionId);
    session.userId = userId;
    session.isGuest = false;
    session.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    session.updatedAt = new Date();
    return this.db.saveSession(session);
  }

  addChatMessage(sessionId: string, message: ChatMessageRecord) {
    const session = this.requireSession(sessionId);
    session.chatHistory.push(message);
    session.updatedAt = new Date();
    return this.db.saveSession(session);
  }

  addPromptRecord(sessionId: string, prompt: PromptRecord) {
    const session = this.requireSession(sessionId);
    session.promptHistory.unshift(prompt);
    session.updatedAt = new Date();
    return this.db.saveSession(session);
  }

  switchActiveModel(sessionId: string, modelId: string) {
    const session = this.requireSession(sessionId);
    session.activeModel = modelId;
    if (!session.modelHistory.includes(modelId)) {
      session.modelHistory.push(modelId);
    }
    session.updatedAt = new Date();
    return this.db.saveSession(session);
  }

  touchSession(sessionId: string) {
    const session = this.db.getSessionById(sessionId);
    if (!session) {
      return null;
    }
    session.updatedAt = new Date();
    session.expiresAt = new Date(Date.now() + (session.isGuest ? 1 : 7) * 24 * 60 * 60 * 1000);
    return this.db.saveSession(session);
  }

  clearSession(sessionId: string) {
    const session = this.requireSession(sessionId);
    session.chatHistory = [];
    session.promptHistory = [];
    session.modelHistory = [session.activeModel];
    session.updatedAt = new Date();
    return this.db.saveSession(session);
  }

  listSessions(userId?: string) {
    const sessions = this.db.getSessions();
    return userId ? sessions.filter((session) => session.userId === userId) : sessions;
  }

  trackSessionTokens(
    sessionId: string,
    userId: string | null,
    agentName: string,
    actionType: string,
    inputText: string,
    outputText: string,
    modelId: string,
  ) {
    const totalTokens = estimateTokens(inputText) + estimateTokens(outputText);
    const stat = this.tokensService.track({
      agentName,
      actionType,
      inputTokens: estimateTokens(inputText),
      outputTokens: estimateTokens(outputText),
      modelId,
      sessionId,
      userId,
    });

    const session = this.db.getSessionById(sessionId);
    if (session) {
      session.tokenStats.totalUsed += totalTokens;
      session.tokenStats.totalCost += estimateCost(totalTokens, this.tokensService.getModel(modelId) ?? undefined);
      this.db.saveSession(session);
    }

    return stat;
  }

  private requireSession(sessionId: string) {
    const session = this.db.getSessionById(sessionId);
    if (!session) {
      throw new NotFoundException('Session not found');
    }
    return session;
  }
}
