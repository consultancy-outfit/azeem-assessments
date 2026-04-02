import { Injectable } from '@nestjs/common';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import {
  AgentRecord,
  AgentTemplateRecord,
  ModelRecord,
  PromptRecord,
  PromptTemplateRecord,
  SessionRecord,
  TokenStatRecord,
  UserRecord,
} from '../domain.types';

function loadJson<T>(fileName: string, fallback: T): T {
  const candidates = [
    join(process.cwd(), 'src', 'data', fileName),
    join(process.cwd(), 'dist', 'data', fileName),
  ];

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return JSON.parse(readFileSync(candidate, 'utf8')) as T;
    }
  }

  return fallback;
}

@Injectable()
export class MockDbService {
  private readonly models = new Map<string, ModelRecord>();
  private readonly promptTemplates = new Map<string, PromptTemplateRecord>();
  private readonly agentTemplates = new Map<string, AgentTemplateRecord>();
  private readonly users = new Map<string, UserRecord>();
  private readonly sessions = new Map<string, SessionRecord>();
  private readonly tokenStats: TokenStatRecord[] = [];
  private readonly agents = new Map<string, AgentRecord>();

  constructor() {
    const models = loadJson<ModelRecord[]>('models.json', []);
    const templates = loadJson<PromptTemplateRecord[]>('prompt-templates.json', []);
    const agentTemplates = loadJson<AgentTemplateRecord[]>('agent-templates.json', []);

    for (const model of models ?? []) {
      this.models.set(model.modelId, model);
    }
    for (const template of templates ?? []) {
      this.promptTemplates.set(template.templateId, template);
    }
    for (const template of agentTemplates ?? []) {
      this.agentTemplates.set(template.templateId, template);
    }
  }

  getModels() {
    return [...this.models.values()];
  }

  upsertModel(model: ModelRecord) {
    this.models.set(model.modelId, model);
    return model;
  }

  getPromptTemplates() {
    return [...this.promptTemplates.values()];
  }

  upsertPromptTemplate(template: PromptTemplateRecord) {
    this.promptTemplates.set(template.templateId, template);
    return template;
  }

  getAgentTemplates() {
    return [...this.agentTemplates.values()];
  }

  upsertAgentTemplate(template: AgentTemplateRecord) {
    this.agentTemplates.set(template.templateId, template);
    return template;
  }

  getUsers() {
    return [...this.users.values()];
  }

  getUserById(id: string) {
    return this.users.get(id) ?? null;
  }

  getUserByEmail(email: string) {
    return [...this.users.values()].find(
      (user) => user.email.toLowerCase() === email.toLowerCase(),
    ) ?? null;
  }

  saveUser(user: UserRecord) {
    this.users.set(user._id, user);
    return user;
  }

  deleteUser(id: string) {
    return this.users.delete(id);
  }

  getSessionById(sessionId: string) {
    return [...this.sessions.values()].find((session) => session.sessionId === sessionId) ?? null;
  }

  saveSession(session: SessionRecord) {
    this.sessions.set(session._id, session);
    return session;
  }

  removeSession(sessionId: string) {
    const session = this.getSessionById(sessionId);
    if (!session) {
      return false;
    }
    return this.sessions.delete(session._id);
  }

  getSessions() {
    return [...this.sessions.values()];
  }

  addTokenStat(stat: TokenStatRecord) {
    this.tokenStats.push(stat);
    return stat;
  }

  getTokenStats() {
    return [...this.tokenStats];
  }

  saveAgent(agent: AgentRecord) {
    this.agents.set(agent._id, agent);
    return agent;
  }

  getAgents() {
    return [...this.agents.values()];
  }

  getAgentById(id: string) {
    return this.agents.get(id) ?? null;
  }

  deleteAgent(id: string) {
    return this.agents.delete(id);
  }
}
