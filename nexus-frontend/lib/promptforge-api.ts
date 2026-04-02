import { agentTemplates, demoModels, promptTemplates } from "@/lib/promptforge-data";

type PromptRequest = {
  answers: Record<string, string | undefined>;
  sessionId: string;
};

type RecommendationRequest = {
  useCase: string;
  audience: string;
  experience: string;
  promptText?: string;
  sessionId?: string | null;
};

type ChatRequest = {
  content?: string;
  modelId: string;
  sessionId: string;
  promptText?: string;
  messageType?: "text" | "audio" | "video" | "image" | "file";
  media?: {
    kind: "audio" | "video" | "image" | "file";
    name: string;
    mimeType: string;
    dataUrl?: string;
    sizeBytes?: number;
    durationMs?: number;
  } | null;
};

type AuthPayload = {
  user: {
    id?: string;
    _id?: string;
    name: string;
    email: string;
    role: string;
  };
  accessToken?: string;
  refreshToken?: string;
  sessionId: string;
};

type SessionPayload = {
  session: {
    sessionId: string;
    isGuest: boolean;
    activeModel: string;
    chatHistory: Array<{
      role: "user" | "assistant" | "system";
      content: string;
      tokens: number;
      modelId: string;
      timestamp: string;
      messageType?: "text" | "audio" | "video" | "image" | "file" | "system";
      media?: ChatRequest["media"];
    }>;
    promptHistory: Array<{
      promptId?: string;
      promptText: string;
      estimatedTokens?: number;
      createdAt: string;
    }>;
    tokenStats?: {
      totalUsed: number;
      totalCost: number;
    };
  };
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  process.env.VITE_API_URL ??
  "http://localhost:3001/api/v1";

function unwrapData<T>(result: { data?: T } | T | null): T | null {
  if (!result) {
    return null;
  }
  if (typeof result === "object" && result !== null && "data" in result) {
    return (result as { data?: T }).data ?? null;
  }
  return result as T;
}

async function safeFetch<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function createGuestSession(): Promise<{ sessionId: string; guestToken: string }> {
  const result = await safeFetch<{ data?: { sessionId: string; guestToken: string } | { sessionId: string; guestToken: string } }>(
    "/auth/guest",
    { method: "POST", body: JSON.stringify({}) },
  );
  const payload = unwrapData(result);
  if (payload && "sessionId" in payload && "guestToken" in payload) {
    return payload;
  }
  return { sessionId: `guest_${Date.now()}`, guestToken: `token_${Date.now()}` };
}

export async function registerRequest(body: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  sessionId?: string | null;
}) {
  const result = await safeFetch<AuthPayload>("/auth/register", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return unwrapData(result);
}

export async function loginRequest(body: {
  email: string;
  password: string;
  sessionId?: string | null;
}) {
  const result = await safeFetch<AuthPayload>("/auth/login", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return unwrapData(result);
}

export async function logoutRequest(body: { userId?: string | null; sessionId?: string | null }) {
  const result = await safeFetch<{ success: boolean }>("/auth/logout", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return unwrapData(result);
}

export async function fetchSessionRequest(sessionId: string) {
  const result = await safeFetch<SessionPayload>(`/sessions/${sessionId}`);
  return unwrapData(result);
}

export async function mergeSessionRequest(body: { guestSessionId: string; userId: string }) {
  const result = await safeFetch<SessionPayload["session"]>("/sessions/merge", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return unwrapData(result);
}

export async function fetchModels() {
  const result = await safeFetch<{ data?: { data?: typeof demoModels } | typeof demoModels }>("/models");
  const payload = unwrapData(result);
  if (Array.isArray(payload)) {
    return payload;
  }
  if (payload && "data" in payload && Array.isArray(payload.data)) {
    return payload.data;
  }
  return demoModels;
}

export async function generatePromptRequest(
  body: PromptRequest,
): Promise<{ promptText: string; estimatedTokens: number }> {
  const result = await safeFetch<{ data?: { promptText: string; estimatedTokens: number } | { promptText: string; estimatedTokens: number } }>(
    "/prompts/generate",
    { method: "POST", body: JSON.stringify(body) },
  );
  const payload = unwrapData(result);
  if (payload && "promptText" in payload && "estimatedTokens" in payload) {
    return payload;
  }

  const template = promptTemplates.find((item) => item.useCase === body.answers.useCase) ?? promptTemplates[0];
  const promptText = template.userPromptTemplate
    .replace("{{audience}}", body.answers.audience ?? "a small team")
    .replace("{{experience}}", body.answers.experience ?? "clear and structured")
    .replace("{{useCase}}", body.answers.useCase ?? "a useful task")
    .replace("{{followUp}}", body.answers.followUp ?? "the best practical implementation");
  return { promptText, estimatedTokens: Math.ceil(promptText.length / 4) };
}

export async function recommendModelsRequest(
  body: RecommendationRequest,
): Promise<typeof demoModels> {
  const result = await safeFetch<{ data?: { recommendations: Array<{ model: (typeof demoModels)[number] }> } | { recommendations: Array<{ model: (typeof demoModels)[number] }> } }>(
    "/models/recommend",
    { method: "POST", body: JSON.stringify(body) },
  );
  const payload = unwrapData(result);
  if (payload && "recommendations" in payload && payload.recommendations?.length) {
    return payload.recommendations.map((item) => item.model);
  }

  return [...demoModels]
    .sort((a, b) => {
      const aScore =
        (a.useCases.includes(body.useCase) ? 40 : 15) +
        (body.experience === "beginner" && a.speed === "fast" ? 20 : 10) +
        a.rating * 10;
      const bScore =
        (b.useCases.includes(body.useCase) ? 40 : 15) +
        (body.experience === "beginner" && b.speed === "fast" ? 20 : 10) +
        b.rating * 10;
      return bScore - aScore;
    })
    .slice(0, 3);
}

export async function sendChatMessageRequest(
  body: ChatRequest,
): Promise<{ content: string; tokens?: number; messageType?: "text"; media?: null }> {
  const result = await safeFetch<{ data?: { message?: { content: string; tokens?: number; messageType?: "text"; media?: null } } } | { message?: { content: string; tokens?: number; messageType?: "text"; media?: null } }>(
    "/chat/message",
    { method: "POST", body: JSON.stringify(body) },
  );
  const payload = unwrapData(result);
  if (payload && "message" in payload && payload.message?.content) {
    return { content: payload.message.content, tokens: payload.message.tokens };
  }

  const model = demoModels.find((item) => item.modelId === body.modelId) ?? demoModels[0];
  const content = body.content ?? `${body.media?.kind ?? "file"} input received`;
  const template = promptTemplates.find((item) =>
    content.toLowerCase().includes(item.useCase.toLowerCase().split(" ")[0] ?? ""),
  );

  if (body.media) {
    return {
      content: [
        `Using ${model.name}, I received your ${body.media.kind} input.`,
        `File: ${body.media.name}`,
        "I can now analyze this media, extract the useful context, and continue the conversation from it.",
      ].join("\n\n"),
      tokens: Math.ceil((content + body.media.name).length / 4),
      messageType: "text",
      media: null,
    };
  }

  return {
    content: [
      `Using ${model.name}, here is a practical response.`,
      template ? `Suggested prompt style: ${template.title}.` : "Suggested prompt style: structured and outcome-focused.",
      body.promptText ? "We will preserve the current prompt context and build on it." : "We can start from a clean slate.",
      "Next step: turn this into a scoped plan with concrete deliverables.",
    ].join("\n\n"),
    tokens: Math.ceil(content.length / 4),
    messageType: "text",
    media: null,
  };
}

export async function switchModelRequest(body: { newModelId: string; sessionId: string }) {
  const result = await safeFetch<{
    success: boolean;
    model: { id: string; name: string; lab: string };
  }>("/chat/switch-model", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return unwrapData(result);
}

export async function fetchChatHistoryRequest(sessionId: string) {
  const result = await safeFetch<{
    messages: Array<{
      role: "user" | "assistant" | "system";
      content: string;
      tokens: number;
      modelId: string;
      timestamp: string;
      messageType?: "text" | "audio" | "video" | "image" | "file" | "system";
      media?: ChatRequest["media"];
    }>;
    activeModel?: string;
    modelHistory?: string[];
  }>(`/chat/history?sessionId=${encodeURIComponent(sessionId)}`);
  return unwrapData(result);
}

export async function clearChatHistoryRequest(sessionId: string) {
  const result = await safeFetch<SessionPayload["session"]>(
    `/chat/history?sessionId=${encodeURIComponent(sessionId)}`,
    { method: "DELETE" },
  );
  return unwrapData(result);
}

export async function fetchTokenStatsRequest(sessionId: string) {
  const result = await safeFetch<{
    stats: Array<{
      _id?: string;
      agentName: string;
      actionType: string;
      totalTokens: number;
      estimatedCostUSD: number;
      timestamp: string;
    }>;
    totalTokens: number;
    totalCost: number;
  }>(`/tokens/session/${encodeURIComponent(sessionId)}`);
  return unwrapData(result);
}

export function fetchAgentTemplates() {

  return agentTemplates;
}
