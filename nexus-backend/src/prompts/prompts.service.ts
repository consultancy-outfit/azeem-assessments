import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { MockDbService } from '../common/services/mock-db.service';
import { ModelsService } from '../models/models.service';
import { SessionsService } from '../sessions/sessions.service';
import { TokensService } from '../tokens/tokens.service';
import { estimateTokens } from '../common/utils/token.util';
import { PromptRecord } from '../common/domain.types';

@Injectable()
export class PromptsService {
  constructor(
    private readonly db: MockDbService,
    private readonly sessionsService: SessionsService,
    private readonly modelsService: ModelsService,
    private readonly tokensService: TokensService,
  ) {}

  generate(body: {
    answers: Record<string, string>;
    sessionId: string;
  }) {
    if (!body?.sessionId) {
      throw new BadRequestException('sessionId is required');
    }

    const session = this.db.getSessionById(body.sessionId);
    if (!session) {
      throw new NotFoundException('Session not found');
    }

    const template = this.pickTemplate(body.answers);
    const promptText = this.composePrompt(template.userPromptTemplate, body.answers);
    const estimatedTokens = estimateTokens(promptText);
    const suggestedModels = template.suggestedModels.length
      ? template.suggestedModels
      : this.modelsService.getTrending().slice(0, 3).map((model) => model.modelId);

    const promptRecord: PromptRecord = {
      promptText,
      modelRecommendations: suggestedModels,
      answers: body.answers,
      createdAt: new Date(),
      promptId: randomUUID(),
      templateUsed: template.templateId,
      estimatedTokens,
    };

    this.sessionsService.addPromptRecord(body.sessionId, promptRecord);
    this.tokensService.track({
      agentName: 'Prompt Builder',
      actionType: 'generate',
      inputTokens: estimateTokens(JSON.stringify(body.answers)),
      outputTokens: estimatedTokens,
      modelId: suggestedModels[0] ?? session.activeModel,
      sessionId: body.sessionId,
      userId: session.userId,
    });

    return {
      promptText,
      templateUsed: template.templateId,
      estimatedTokens,
      suggestedModels,
    };
  }

  regenerate(promptId: string, sessionId: string) {
    const session = this.db.getSessionById(sessionId);
    if (!session) {
      throw new NotFoundException('Session not found');
    }

    const record = session.promptHistory.find((item) => item.promptId === promptId);
    if (!record) {
      throw new NotFoundException('Prompt not found');
    }

    const promptText = `${record.promptText}\n\nRefinement: keep the same intent but improve clarity and output structure.`;
    const estimatedTokens = estimateTokens(promptText);
    this.tokensService.track({
      agentName: 'Prompt Builder',
      actionType: 'regenerate',
      inputTokens: estimateTokens(promptId),
      outputTokens: estimatedTokens,
      modelId: session.activeModel,
      sessionId,
      userId: session.userId,
    });

    return { promptText, estimatedTokens };
  }

  history(sessionId: string) {
    const session = this.db.getSessionById(sessionId);
    if (!session) {
      throw new NotFoundException('Session not found');
    }

    return session.promptHistory;
  }

  delete(promptId: string, sessionId: string) {
    const session = this.db.getSessionById(sessionId);
    if (!session) {
      throw new NotFoundException('Session not found');
    }

    session.promptHistory = session.promptHistory.filter((item) => item.promptId !== promptId);
    session.updatedAt = new Date();
    this.db.saveSession(session);
    return { success: true };
  }

  private pickTemplate(answers: Record<string, string>) {
    const templates = this.db.getPromptTemplates();
    const match =
      templates.find(
        (template) =>
          template.useCase.toLowerCase() === (answers.useCase ?? '').toLowerCase() ||
          template.category.toLowerCase() === (answers.useCase ?? '').toLowerCase(),
      ) ?? templates[0];

    if (!match) {
      throw new NotFoundException('No prompt templates available');
    }

    return match;
  }

  private composePrompt(template: string, answers: Record<string, string>) {
    const replacements: Record<string, string> = {
      ...answers,
      experience:
        answers.experience === 'beginner'
          ? 'friendly and step-by-step'
          : answers.experience === 'researcher'
            ? 'rigorous and analytical'
            : 'concise and implementation-focused',
      audience:
        answers.audience === 'company'
          ? 'a company audience'
          : answers.audience === 'customers'
            ? 'customers'
            : answers.audience ?? 'general users',
      followUp: answers.followUp ?? 'none',
    };

    return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
      return replacements[key] ?? '';
    });
  }
}
