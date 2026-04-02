export type Role = 'user' | 'admin';
export type Speed = 'fast' | 'medium' | 'slow';
export type AudienceLevel = 'beginner' | 'developer' | 'researcher';
export type ChatMessageType = 'text' | 'audio' | 'video' | 'image' | 'file' | 'system';

export interface ChatMediaRecord {
  kind: Exclude<ChatMessageType, 'text' | 'system'>;
  name: string;
  mimeType: string;
  dataUrl?: string;
  sizeBytes?: number;
  durationMs?: number;
}

export interface UserRecord {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  preferences: {
    defaultModel?: string;
    theme: string;
    language: string;
  };
  tokenStats: {
    totalUsed: number;
    totalCost: number;
  };
  refreshTokenHash?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatMessageRecord {
  role: 'user' | 'assistant' | 'system';
  content: string;
  modelId: string;
  tokens: number;
  timestamp: Date;
  messageType?: ChatMessageType;
  media?: ChatMediaRecord | null;
}

export interface PromptRecord {
  promptText: string;
  modelRecommendations: string[];
  answers: Record<string, string>;
  createdAt: Date;
  promptId: string;
  templateUsed?: string;
  estimatedTokens?: number;
}

export interface SessionRecord {
  _id: string;
  sessionId: string;
  userId: string | null;
  isGuest: boolean;
  chatHistory: ChatMessageRecord[];
  promptHistory: PromptRecord[];
  activeModel: string;
  modelHistory: string[];
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
  tokenStats: {
    totalUsed: number;
    totalCost: number;
  };
}

export interface ModelRecord {
  _id: string;
  modelId: string;
  name: string;
  lab: string;
  labIcon: string;
  category: string[];
  contextWindow: number;
  inputPricePer1M: number;
  outputPricePer1M: number;
  isFree: boolean;
  isOpenSource: boolean;
  license: string;
  multimodal: boolean;
  speed: Speed;
  bestFor: string[];
  rating: number;
  reviewCount: number;
  description: string;
  useCases: string[];
  benchmarks: {
    MMLU: number;
    HumanEval: number;
    MATH: number;
  };
  tags: string[];
  isLive: boolean;
  isFeatured: boolean;
  isTrending: boolean;
}

export interface TokenStatRecord {
  _id: string;
  sessionId: string;
  userId: string | null;
  agentName: string;
  actionType: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimatedCostUSD: number;
  modelId: string;
  timestamp: Date;
}

export interface PromptTemplateRecord {
  _id: string;
  templateId: string;
  title: string;
  category: string;
  useCase: string;
  audienceLevel: AudienceLevel;
  systemPrompt: string;
  userPromptTemplate: string;
  tags: string[];
  suggestedModels: string[];
}

export interface AgentTemplateRecord {
  _id: string;
  templateId: string;
  title: string;
  description: string;
  icon: string;
  suggestedModels: string[];
  tools: string[];
}

export interface AgentRecord {
  _id: string;
  agentId: string;
  sessionId: string;
  userId: string | null;
  name: string;
  modelId: string;
  systemPrompt: string;
  tools: string[];
  memoryType: string;
  createdAt: Date;
  updatedAt: Date;
}
