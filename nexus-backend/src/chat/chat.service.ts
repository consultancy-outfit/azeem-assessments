import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { ChatMediaRecord, ChatMessageRecord, ChatMessageType } from '../common/domain.types';
import { MockDbService } from '../common/services/mock-db.service';
import { estimateTokens } from '../common/utils/token.util';
import { ModelsService } from '../models/models.service';
import { PromptsService } from '../prompts/prompts.service';
import { SessionsService } from '../sessions/sessions.service';
import { TokensService } from '../tokens/tokens.service';

@Injectable()
export class ChatService {
  constructor(
    private readonly db: MockDbService,
    private readonly sessionsService: SessionsService,
    private readonly modelsService: ModelsService,
    private readonly promptsService: PromptsService,
    private readonly tokensService: TokensService,
  ) {}

  sendMessage(body: {
    content?: string;
    modelId?: string;
    sessionId: string;
    messageType?: ChatMessageType;
    media?: ChatMediaRecord | null;
  }) {
    const messageType = body.messageType ?? (body.media?.kind ?? 'text');
    const content = body.content?.trim() ?? '';
    if (!content && !body.media) {
      throw new BadRequestException('content or media is required');
    }
    const session = this.db.getSessionById(body.sessionId);
    if (!session) {
      throw new NotFoundException('Session not found');
    }

    const modelId = body.modelId ?? session.activeModel ?? this.db.getModels()[0]?.modelId ?? 'gpt-4o-mini';
    const model = this.modelsService.getById(modelId) ?? this.db.getModels()[0];
    const normalizedContent = this.buildNormalizedContent(content, body.media);
    const response = this.generateResponse(normalizedContent, model?.modelId ?? modelId, messageType, body.media);
    const userMessage: ChatMessageRecord = {
      role: 'user',
      content: normalizedContent,
      modelId,
      tokens: estimateTokens(normalizedContent),
      timestamp: new Date(),
      messageType,
      media: body.media ?? null,
    };
    const assistantMessage: ChatMessageRecord = {
      role: 'assistant',
      content: response,
      modelId,
      tokens: estimateTokens(response),
      timestamp: new Date(),
      messageType: 'text',
      media: null,
    };

    this.sessionsService.addChatMessage(body.sessionId, userMessage);
    this.sessionsService.addChatMessage(body.sessionId, assistantMessage);
    this.tokensService.track({
      agentName: 'Chat',
      actionType: 'message',
      inputTokens: userMessage.tokens,
      outputTokens: assistantMessage.tokens,
      modelId,
      sessionId: body.sessionId,
      userId: session.userId,
    });

    return {
      message: {
        ...assistantMessage,
        id: randomUUID(),
      },
    };
  }

  switchModel(newModelId: string, sessionId: string) {
    const session = this.db.getSessionById(sessionId);
    if (!session) {
      throw new NotFoundException('Session not found');
    }

    const model = this.modelsService.getById(newModelId);
    if (!model) {
      throw new NotFoundException('Model not found');
    }

    this.sessionsService.switchActiveModel(sessionId, newModelId);
    const systemMessage: ChatMessageRecord = {
      role: 'system',
      content: `Switched to ${model.name} - History preserved`,
      modelId: newModelId,
      tokens: estimateTokens(model.name),
      timestamp: new Date(),
    };
    this.sessionsService.addChatMessage(sessionId, systemMessage);
    this.tokensService.track({
      agentName: 'Chat',
      actionType: 'switch-model',
      inputTokens: 2,
      outputTokens: systemMessage.tokens,
      modelId: newModelId,
      sessionId,
      userId: session.userId,
    });

    return {
      success: true,
      model: {
        id: model.modelId,
        name: model.name,
        lab: model.lab,
      },
    };
  }

  getHistory(sessionId: string) {
    const session = this.db.getSessionById(sessionId);
    if (!session) {
      throw new NotFoundException('Session not found');
    }

    return {
      messages: session.chatHistory,
      activeModel: session.activeModel,
      modelHistory: session.modelHistory,
    };
  }

  clearHistory(sessionId: string) {
    return this.sessionsService.clearSession(sessionId);
  }

  private generateResponse(
    content: string,
    modelId: string,
    messageType: ChatMessageType,
    media?: ChatMediaRecord | null,
  ) {
    const lower = content.toLowerCase();
    const template =
      this.db.getPromptTemplates().find((item) =>
        [item.useCase, item.category, item.tags.join(' ')].join(' ').toLowerCase().includes(lower.split(' ')[0] ?? ''),
      ) ?? this.db.getPromptTemplates()[0];

    const lead = template
      ? `Using ${template.title.toLowerCase()}, here's a practical response:`
      : 'Here is a helpful response:';

    const fallback = this.db.getModels().find((item) => item.modelId === modelId)?.bestFor?.[0] ?? 'general assistance';
    if (messageType !== 'text' && media) {
      return `${lead}\n\nI received your ${media.kind} input: ${media.name}.\n\nDetected context: ${content.trim()}\n\nActionable next step: I can analyze the ${media.kind}, summarize it, and then focus on ${fallback} while keeping the result concise and useful.`;
    }

    return `${lead}\n\n${content.trim()}\n\nActionable next step: focus on ${fallback}, keep the output concise, and validate the result before shipping.`;
  }

  private buildNormalizedContent(content: string, media?: ChatMediaRecord | null) {
    if (content) {
      return content;
    }
    if (!media) {
      return '';
    }

    return `${media.kind.toUpperCase()} input received: ${media.name}`;
  }
}
