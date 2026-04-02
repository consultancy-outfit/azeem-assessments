"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { agentTemplates, demoModels, promptTemplates, quickActions } from "@/lib/promptforge-data";
import {
  clearChatHistoryRequest,
  createGuestSession,
  fetchAgentTemplates,
  fetchChatHistoryRequest,
  fetchModels,
  fetchSessionRequest,
  fetchTokenStatsRequest,
  generatePromptRequest,
  loginRequest,
  logoutRequest,
  mergeSessionRequest,
  recommendModelsRequest,
  registerRequest,
  sendChatMessageRequest,
  switchModelRequest,
} from "@/lib/promptforge-api";

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export type PromptAnswerMap = {
  useCase?: string;
  audience?: string;
  experience?: string;
  followUp?: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  tokens: number;
  modelId: string;
  timestamp: string;
  messageType?: "text" | "audio" | "video" | "image" | "file" | "system";
  media?: {
    kind: "audio" | "video" | "image" | "file";
    name: string;
    mimeType: string;
    dataUrl?: string;
    sizeBytes?: number;
    durationMs?: number;
  } | null;
};

export type ChatSubmission = {
  content?: string;
  messageType?: "text" | "audio" | "video" | "image" | "file";
  media?: ChatMessage["media"];
};

type TokenActivity = {
  id: string;
  agentName: string;
  actionType: string;
  tokens: number;
  cost: number;
  timestamp: string;
};

type AgentDraft = {
  id: string;
  name: string;
  description: string;
  modelId: string;
  tools: string[];
  memoryType: string;
  systemPrompt: string;
  createdAt: string;
};

type NexusAIContextValue = {
  isReady: boolean;
  user: User | null;
  isGuest: boolean;
  sessionId: string | null;
  models: typeof demoModels;
  featuredModels: typeof demoModels;
  recommendedModels: typeof demoModels;
  promptText: string;
  promptAnswers: PromptAnswerMap;
  promptHistory: Array<{ id: string; text: string; tokens: number; createdAt: string }>;
  activeModelId: string;
  messages: ChatMessage[];
  tokenTotal: number;
  tokenCost: number;
  tokenActivities: TokenActivity[];
  agentDrafts: AgentDraft[];
  appLanguage: string;
  initQuickAction: (text: string) => Promise<void>;
  setPromptAnswer: (key: keyof PromptAnswerMap, value: string) => void;
  generatePrompt: () => Promise<void>;
  sendMessage: (input: string | ChatSubmission) => Promise<void>;
  switchModel: (modelId: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  saveAgent: (draft: Omit<AgentDraft, "id" | "createdAt">) => void;
  clearChat: () => Promise<void>;
  setAppLanguage: (value: string) => void;
  availablePromptTemplates: typeof promptTemplates;
  availableAgentTemplates: typeof agentTemplates;
  quickActionPrompts: typeof quickActions;
};

const NexusAIContext = createContext<NexusAIContextValue | null>(null);

const AUTH_KEY = "pf_auth";
const GUEST_KEY = "pf_guest";
const APP_KEY = "pf_app_state";

function estimateTokens(text: string) {
  return Math.max(1, Math.ceil(text.length / 4));
}

function createId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeUser(user: { id?: string; _id?: string; name: string; email: string; role: string }) {
  return {
    id: user.id ?? user._id ?? createId("user"),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(true);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [models, setModels] = useState(demoModels);
  const [recommendedModels, setRecommendedModels] = useState(demoModels.slice(0, 3));
  const [promptText, setPromptText] = useState("");
  const [promptAnswers, setPromptAnswers] = useState<PromptAnswerMap>({});
  const [promptHistory, setPromptHistory] = useState<
    Array<{ id: string; text: string; tokens: number; createdAt: string }>
  >([]);
  const [activeModelId, setActiveModelId] = useState(demoModels[0].modelId);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [tokenTotal, setTokenTotal] = useState(0);
  const [tokenCost, setTokenCost] = useState(0);
  const [tokenActivities, setTokenActivities] = useState<TokenActivity[]>([]);
  const [agentDrafts, setAgentDrafts] = useState<AgentDraft[]>([]);
  const [appLanguage, setAppLanguage] = useState("English");
  const initializedRef = useRef(false);

  const restoreSessionState = async (nextSessionId: string | null) => {
    if (!nextSessionId) {
      return;
    }

    const [sessionResult, chatResult, tokenResult] = await Promise.all([
      fetchSessionRequest(nextSessionId),
      fetchChatHistoryRequest(nextSessionId),
      fetchTokenStatsRequest(nextSessionId),
    ]);

    const session = sessionResult?.session;
    if (session) {
      setPromptHistory(
        (session.promptHistory ?? []).map((item) => ({
          id: item.promptId ?? createId("prompt"),
          text: item.promptText,
          tokens: item.estimatedTokens ?? estimateTokens(item.promptText),
          createdAt: item.createdAt,
        })),
      );
      setActiveModelId(session.activeModel ?? demoModels[0].modelId);
      setTokenTotal(session.tokenStats?.totalUsed ?? 0);
      setTokenCost(session.tokenStats?.totalCost ?? 0);
    }

    if (chatResult?.messages) {
      setMessages(
        chatResult.messages.map((message) => ({
          id: createId("msg"),
          role: message.role,
          content: message.content,
          tokens: message.tokens ?? estimateTokens(message.content),
          modelId: message.modelId ?? demoModels[0].modelId,
          timestamp: message.timestamp ?? new Date().toISOString(),
          messageType: message.messageType ?? "text",
          media: message.media ?? null,
        })),
      );
      if (chatResult.activeModel) {
        setActiveModelId(chatResult.activeModel);
      }
    }

    if (tokenResult) {
      setTokenTotal(tokenResult.totalTokens ?? 0);
      setTokenCost(tokenResult.totalCost ?? 0);
      setTokenActivities(
        (tokenResult.stats ?? []).slice(-10).reverse().map((item) => ({
          id: item._id ?? createId("tok"),
          agentName: item.agentName,
          actionType: item.actionType,
          tokens: item.totalTokens,
          cost: item.estimatedCostUSD,
          timestamp: item.timestamp,
        })),
      );
    }
  };

  useEffect(() => {
    if (initializedRef.current) {
      return;
    }

    initializedRef.current = true;
    const authRaw = typeof window !== "undefined" ? localStorage.getItem(AUTH_KEY) : null;
    const guestRaw = typeof window !== "undefined" ? sessionStorage.getItem(GUEST_KEY) : null;
    const appRaw = typeof window !== "undefined" ? localStorage.getItem(APP_KEY) : null;

    if (appRaw) {
      try {
        const parsed = JSON.parse(appRaw);
        setPromptHistory(parsed.promptHistory ?? []);
        setMessages(parsed.messages ?? []);
        setTokenTotal(parsed.tokenTotal ?? 0);
        setTokenCost(parsed.tokenCost ?? 0);
        setTokenActivities(parsed.tokenActivities ?? []);
        setAgentDrafts(parsed.agentDrafts ?? []);
        setPromptText(parsed.promptText ?? "");
        setPromptAnswers(parsed.promptAnswers ?? {});
        setActiveModelId(parsed.activeModelId ?? demoModels[0].modelId);
        setAppLanguage(parsed.appLanguage ?? "English");
      } catch {}
    }

    const hydrate = async () => {
      let nextSessionId: string | null = null;

      if (authRaw) {
        try {
          const auth = JSON.parse(authRaw);
          setUser(auth.user ? normalizeUser(auth.user) : null);
          setIsGuest(false);
          nextSessionId = auth.sessionId ?? createId("session");
          setSessionId(nextSessionId);
        } catch {}
      } else if (guestRaw) {
        try {
          const guest = JSON.parse(guestRaw);
          setIsGuest(true);
          nextSessionId = guest.sessionId;
          setSessionId(nextSessionId);
        } catch {}
      } else {
        const guest = await createGuestSession();
        sessionStorage.setItem(GUEST_KEY, JSON.stringify(guest));
        setIsGuest(true);
        nextSessionId = guest.sessionId;
        setSessionId(nextSessionId);
      }

      const loadedModels = await fetchModels();
      if (loadedModels.length) {
        setModels(loadedModels);
        setRecommendedModels(loadedModels.slice(0, 3));
        setActiveModelId((current) => current || loadedModels[0].modelId);
      }

      await restoreSessionState(nextSessionId);
      setIsReady(true);
    };

    void hydrate();
  }, []);

  useEffect(() => {
    if (!isReady || typeof window === "undefined") {
      return;
    }

    localStorage.setItem(
      APP_KEY,
      JSON.stringify({
        promptHistory,
        messages,
        tokenTotal,
        tokenCost,
        tokenActivities,
        agentDrafts,
        promptText,
        promptAnswers,
        activeModelId,
        appLanguage,
      }),
    );
  }, [
    activeModelId,
    agentDrafts,
    appLanguage,
    isReady,
    messages,
    promptAnswers,
    promptHistory,
    promptText,
    tokenActivities,
    tokenCost,
    tokenTotal,
  ]);

  const track = (agentName: string, actionType: string, input: string, output: string) => {
    const tokens = estimateTokens(input) + estimateTokens(output);
    const cost = Number((tokens / 1000000).toFixed(6));
    const activity = {
      id: createId("tok"),
      agentName,
      actionType,
      tokens,
      cost,
      timestamp: new Date().toISOString(),
    };

    setTokenTotal((value) => value + tokens);
    setTokenCost((value) => Number((value + cost).toFixed(6)));
    setTokenActivities((value) => [activity, ...value].slice(0, 10));
  };

  const setPromptAnswer = (key: keyof PromptAnswerMap, value: string) => {
    setPromptAnswers((current) => ({ ...current, [key]: value }));
  };

  const generatePrompt = async () => {
    const currentSessionId = sessionId ?? createId("session");
    const result = await generatePromptRequest({ answers: promptAnswers, sessionId: currentSessionId });
    const historyItem = {
      id: createId("prompt"),
      text: result.promptText,
      tokens: result.estimatedTokens,
      createdAt: new Date().toISOString(),
    };

    setPromptText(result.promptText);
    setPromptHistory((current) => [historyItem, ...current].slice(0, 8));
    track("Prompt Builder", "generate", JSON.stringify(promptAnswers), result.promptText);

    const recommendations = await recommendModelsRequest({
      useCase: promptAnswers.useCase ?? "general",
      audience: promptAnswers.audience ?? "team",
      experience: promptAnswers.experience ?? "developer",
      promptText: result.promptText,
      sessionId: currentSessionId,
    });

    setRecommendedModels(recommendations);
    const tokenResult = await fetchTokenStatsRequest(currentSessionId);
    if (tokenResult) {
      setTokenTotal(tokenResult.totalTokens ?? 0);
      setTokenCost(tokenResult.totalCost ?? 0);
    }
  };

  const sendMessage = async (input: string | ChatSubmission) => {
    const submission =
      typeof input === "string"
        ? ({ content: input, messageType: "text", media: null } satisfies ChatSubmission)
        : {
            content: input.content ?? "",
            messageType: input.messageType ?? (input.media?.kind ?? "text"),
            media: input.media ?? null,
          };

    const normalizedContent = submission.content?.trim() ?? "";
    if (!normalizedContent && !submission.media) {
      return;
    }

    const currentModel = models.find((item) => item.modelId === activeModelId) ?? models[0];
    const currentSessionId = sessionId ?? createId("session");
    const userMessage: ChatMessage = {
      id: createId("msg"),
      role: "user",
      content:
        normalizedContent || `${submission.media?.kind?.toUpperCase() ?? "FILE"} input: ${submission.media?.name ?? "attachment"}`,
      tokens: estimateTokens(
        normalizedContent || `${submission.media?.kind ?? "file"} ${submission.media?.name ?? "attachment"}`,
      ),
      modelId: currentModel.modelId,
      timestamp: new Date().toISOString(),
      messageType: submission.messageType,
      media: submission.media ?? null,
    };

    setMessages((current) => [...current, userMessage]);
    const response = await sendChatMessageRequest({
      content: normalizedContent,
      modelId: currentModel.modelId,
      sessionId: currentSessionId,
      promptText,
      messageType: submission.messageType,
      media: submission.media ?? null,
    });

    const assistantMessage: ChatMessage = {
      id: createId("msg"),
      role: "assistant",
      content: response.content,
      tokens: response.tokens ?? estimateTokens(response.content),
      modelId: currentModel.modelId,
      timestamp: new Date().toISOString(),
      messageType: response.messageType ?? "text",
      media: response.media ?? null,
    };

    setMessages((current) => [...current, assistantMessage]);
    track(
      "Chat Messages",
      submission.messageType === "text" ? "message" : `${submission.messageType}-message`,
      normalizedContent || submission.media?.name || "media",
      response.content,
    );
    const tokenResult = await fetchTokenStatsRequest(currentSessionId);
    if (tokenResult) {
      setTokenTotal(tokenResult.totalTokens ?? 0);
      setTokenCost(tokenResult.totalCost ?? 0);
    }
  };

  const initQuickAction = async (text: string) => {
    await sendMessage(text);
  };

  const switchModel = async (modelId: string) => {
    const nextModel = models.find((item) => item.modelId === modelId);
    if (!nextModel) {
      return;
    }

    const currentSessionId = sessionId ?? createId("session");
    const backendSwitch = await switchModelRequest({ newModelId: modelId, sessionId: currentSessionId });
    setActiveModelId(modelId);
    const systemMessage: ChatMessage = {
      id: createId("sys"),
      role: "system",
      content: `Switched to ${backendSwitch?.model?.name ?? nextModel.name} · History preserved`,
      tokens: estimateTokens(nextModel.name),
      modelId,
      timestamp: new Date().toISOString(),
    };
    setMessages((current) => [...current, systemMessage]);
    track("Chat Messages", "switch-model", activeModelId, nextModel.name);
  };

  const register = async (name: string, email: string, password: string) => {
    const guestSessionId = sessionId;
    const result = await registerRequest({
      name,
      email,
      password,
      confirmPassword: password,
      sessionId: guestSessionId,
    });
    const nextUser = result?.user
      ? normalizeUser(result.user)
      : { id: createId("user"), name, email, role: "user" };
    const nextSessionId = result?.sessionId ?? guestSessionId ?? createId("session");

    if (guestSessionId && guestSessionId !== nextSessionId) {
      await mergeSessionRequest({ guestSessionId, userId: nextUser.id });
    }

    localStorage.setItem(AUTH_KEY, JSON.stringify({ user: nextUser, sessionId: nextSessionId }));
    sessionStorage.removeItem(GUEST_KEY);
    setUser(nextUser);
    setIsGuest(false);
    setSessionId(nextSessionId);
    await restoreSessionState(nextSessionId);
    track("Auth", "register", email, name);
  };

  const login = async (email: string, password: string) => {
    const guestSessionId = sessionId;
    const result = await loginRequest({
      email,
      password,
      sessionId: guestSessionId,
    });
    const nextUser = result?.user
      ? normalizeUser(result.user)
      : {
          id: createId("user"),
          name: email.split("@")[0] || "Builder",
          email,
          role: "user",
        };
    const nextSessionId = result?.sessionId ?? guestSessionId ?? createId("session");

    if (guestSessionId && guestSessionId !== nextSessionId) {
      await mergeSessionRequest({ guestSessionId, userId: nextUser.id });
    }

    localStorage.setItem(AUTH_KEY, JSON.stringify({ user: nextUser, sessionId: nextSessionId }));
    sessionStorage.removeItem(GUEST_KEY);
    setUser(nextUser);
    setIsGuest(false);
    setSessionId(nextSessionId);
    await restoreSessionState(nextSessionId);
    track("Auth", "login", email, nextUser.name);
  };

  const logout = async () => {
    await logoutRequest({ userId: user?.id ?? null, sessionId });
    localStorage.removeItem(AUTH_KEY);
    setUser(null);
    setIsGuest(true);
    const nextGuest = await createGuestSession();
    sessionStorage.setItem(GUEST_KEY, JSON.stringify(nextGuest));
    setSessionId(nextGuest.sessionId);
    setMessages([]);
    setPromptHistory([]);
    setPromptText("");
    setPromptAnswers({});
    await restoreSessionState(nextGuest.sessionId);
    track("Auth", "logout", "logout", "guest");
  };

  const saveAgent = (draft: Omit<AgentDraft, "id" | "createdAt">) => {
    const nextDraft: AgentDraft = {
      ...draft,
      id: createId("agent"),
      createdAt: new Date().toISOString(),
    };
    setAgentDrafts((current) => [nextDraft, ...current]);
    track("Agents", "save", draft.name, draft.systemPrompt);
  };

  const clearChat = async () => {
    if (sessionId) {
      await clearChatHistoryRequest(sessionId);
    }
    setMessages([]);
    setPromptHistory([]);
    setPromptText("");
    track("Chat Messages", "clear-history", "chat", "cleared");
  };

  const availableAgentTemplates = useMemo(() => fetchAgentTemplates(), []);

  const value = {
    isReady,
    user,
    isGuest,
    sessionId,
    models,
    featuredModels: models.filter((item) => item.isFeatured).slice(0, 6),
    recommendedModels,
    promptText,
    promptAnswers,
    promptHistory,
    activeModelId,
    messages,
    tokenTotal,
    tokenCost,
    tokenActivities,
    agentDrafts,
    appLanguage,
    initQuickAction,
    setPromptAnswer,
    generatePrompt,
    sendMessage,
    switchModel,
    register,
    login,
    logout,
    saveAgent,
    clearChat,
    setAppLanguage,
    availablePromptTemplates: promptTemplates,
    availableAgentTemplates,
    quickActionPrompts: quickActions,
  } satisfies NexusAIContextValue;

  return <NexusAIContext.Provider value={value}>{children}</NexusAIContext.Provider>;
}

export function useNexusAI() {
  const context = useContext(NexusAIContext);
  if (!context) {
    throw new Error("useNexusAI must be used inside AppProvider");
  }
  return context;
}

export function usePromptForge() {
  return useNexusAI();
}

export function useApp() {
  const app = useNexusAI();

  return {
    ready: app.isReady,
    auth: {
      user: app.user,
      isGuest: app.isGuest,
      sessionId: app.sessionId,
    },
    models: app.models,
    templates: app.availablePromptTemplates,
    agents: app.agentDrafts.map((agent) => ({
      ...agent,
      title: agent.name,
    })),
    chatMessages: app.messages,
    tokenStats: app.tokenActivities.map((item) => ({
      id: item.id,
      agentName: item.agentName,
      actionType: item.actionType,
      totalTokens: item.tokens,
      estimatedCostUSD: item.cost,
      timestamp: item.timestamp,
    })),
    actions: {
      login: app.login,
      register: app.register,
      logout: app.logout,
      loginDemo: (name: string, email: string) => app.register(name, email, "demo-password"),
      initGuestSession: () => app.logout(),
      sendMessage: (content: string | ChatSubmission, modelId?: string) => {
        if (modelId && modelId !== app.activeModelId) {
          return app.switchModel(modelId).then(() => app.sendMessage(content));
        }
        return app.sendMessage(content);
      },
      generatePrompt: async (answers: Record<string, string>) => {
        for (const [key, value] of Object.entries(answers)) {
          app.setPromptAnswer(key as keyof PromptAnswerMap, value);
        }
        return app.generatePrompt();
      },
      saveAgent: (name: string, modelId: string) =>
        app.saveAgent({
          name,
          description: "Saved from compatibility action",
          modelId,
          tools: ["memory"],
          memoryType: "conversation history",
          systemPrompt: "You are a reliable AI agent.",
        }),
      setTheme: (_theme: string) => {},
      track: () => {},
    },
  };
}

