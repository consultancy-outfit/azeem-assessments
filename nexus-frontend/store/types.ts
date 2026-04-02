export type Role = "user" | "assistant" | "system";

export type AppUser = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
};

export type AppAuthState = {
  user: AppUser | null;
  isGuest: boolean;
  sessionId: string | null;
  accessToken: string | null;
  theme: "light" | "warm";
};

export type ChatMessage = {
  id: string;
  role: Role;
  content: string;
  modelId: string;
  tokens: number;
  timestamp: string;
};

export type PromptTemplate = {
  templateId: string;
  title: string;
  category: string;
  useCase: string;
  audienceLevel?: string;
  systemPrompt: string;
  userPromptTemplate: string;
  tags: string[];
  suggestedModels: string[];
};

export type ModelRecord = {
  modelId: string;
  name: string;
  lab: string;
  labIcon?: string;
  category: string[];
  contextWindow: number;
  inputPricePer1M: number;
  outputPricePer1M: number;
  isFree: boolean;
  isOpenSource: boolean;
  license: string;
  multimodal: boolean;
  speed: "fast" | "medium" | "slow";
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
};

export type AgentTemplate = {
  id: string;
  title: string;
  modelId: string;
  description: string;
  tools: string[];
};

export type TokenStat = {
  id: string;
  agentName: string;
  actionType: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimatedCostUSD: number;
  modelId: string;
  timestamp: string;
};
