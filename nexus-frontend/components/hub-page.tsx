"use client";

import { useMemo, useState } from "react";
import { useNexusAI } from "@/components/app-provider";
import { Badge, Button, Card, SecondaryButton } from "@/components/ui/primitives";

const useCaseOptions = [
  "Write content",
  "Create images",
  "Build something",
  "Automate work",
  "Analyse data",
  "Just exploring",
];

const audienceOptions = ["Just me", "My team", "My company", "My customers", "Students", "Anyone / public"];
const experienceOptions = ["beginner", "some experience", "developer", "researcher"];
const followUpOptions = ["React", "Next.js", "Marketing", "Slides", "Python", "Research summary"];

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function HubPage() {
  const {
    activeModelId,
    clearChat,
    generatePrompt,
    initQuickAction,
    messages,
    models,
    promptAnswers,
    promptText,
    recommendedModels,
    sendMessage,
    setPromptAnswer,
    switchModel,
    tokenActivities,
    tokenCost,
    tokenTotal,
  } = useNexusAI();
  const [draft, setDraft] = useState("");

  const activeModel = useMemo(
    () => models.find((item) => item.modelId === activeModelId) ?? models[0],
    [activeModelId, models],
  );

  return (
    <div className="pf-shell-grid">
      <aside className="space-y-4">
        <Card className="space-y-4 p-4">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--muted)]">
            Model Browser
          </p>
          <input className="pf-input" placeholder={`Search ${models.length} models...`} />
          <div className="max-h-[540px] space-y-2 overflow-auto pr-1">
            {models.map((model) => {
              const active = model.modelId === activeModelId;
              return (
                <button
                  key={model.modelId}
                  type="button"
                  onClick={() => switchModel(model.modelId)}
                  className={`w-full rounded-2xl border p-3 text-left transition ${
                    active
                      ? "border-[rgba(217,119,6,0.4)] bg-[var(--accent-soft)]"
                      : "border-[var(--border)] bg-white/80 hover:border-[rgba(217,119,6,0.24)]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">{model.name}</p>
                    <span className="text-xs text-green-700">Live</span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted)]">{model.lab}</p>
                </button>
              );
            })}
          </div>
        </Card>
      </aside>

      <section className="space-y-4">
        <Card className="space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--muted)]">
                Active Model
              </p>
              <h1 className="text-2xl font-semibold">{activeModel.name}</h1>
              <p className="text-sm text-[var(--muted)]">{activeModel.lab}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge>{activeModel.contextWindow.toLocaleString()} ctx</Badge>
              <Badge>{tokenTotal} tok</Badge>
              <Badge>${tokenCost.toFixed(4)}</Badge>
            </div>
          </div>
        </Card>

        <Card className="space-y-4 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--muted)]">
                Prompt Builder
              </p>
              <h2 className="text-2xl font-semibold">What would you like to do today?</h2>
            </div>
            <Button onClick={() => void generatePrompt()}>Build Prompt</Button>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {useCaseOptions.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setPromptAnswer("useCase", value)}
                className={`rounded-2xl border p-4 text-left ${
                  promptAnswers.useCase === value
                    ? "border-[rgba(217,119,6,0.4)] bg-[var(--accent-soft)]"
                    : "border-[var(--border)] bg-white/80"
                }`}
              >
                <p className="font-medium">{value}</p>
              </button>
            ))}
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <select
              className="pf-select"
              value={promptAnswers.audience ?? ""}
              onChange={(event) => setPromptAnswer("audience", event.target.value)}
            >
              <option value="">Who is this for?</option>
              {audienceOptions.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
            <select
              className="pf-select"
              value={promptAnswers.experience ?? ""}
              onChange={(event) => setPromptAnswer("experience", event.target.value)}
            >
              <option value="">Experience level</option>
              {experienceOptions.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap gap-2">
            {followUpOptions.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setPromptAnswer("followUp", value)}
                className={`rounded-full border px-3 py-2 text-sm ${
                  promptAnswers.followUp === value
                    ? "border-[rgba(217,119,6,0.4)] bg-[var(--accent-soft)]"
                    : "border-[var(--border)] bg-white/80"
                }`}
              >
                {value}
              </button>
            ))}
          </div>
          {promptText ? (
            <div className="rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <Badge>~{Math.ceil(promptText.length / 4)} tokens</Badge>
                <div className="flex flex-wrap gap-2">
                  <SecondaryButton onClick={() => void sendMessage(promptText)}>
                    ▶ Run prompt
                  </SecondaryButton>
                  <SecondaryButton onClick={() => void generatePrompt()}>↻ Regenerate</SecondaryButton>
                </div>
              </div>
              <p className="whitespace-pre-wrap text-sm leading-7">{promptText}</p>
            </div>
          ) : null}
          <div className="grid gap-3 md:grid-cols-3">
            {recommendedModels.map((model) => (
              <Card key={model.modelId} className="p-4">
                <div className="flex items-center justify-between">
                  <Badge>{model.lab}</Badge>
                  <Badge>{model.rating.toFixed(1)}★</Badge>
                </div>
                <p className="mt-3 text-lg font-semibold">{model.name}</p>
                <p className="mt-2 text-sm text-[var(--muted)]">{model.description}</p>
                <div className="mt-4 flex gap-2">
                  <Button className="flex-1" onClick={() => switchModel(model.modelId)}>
                    Use this model
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </Card>

        <Card className="space-y-4 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--muted)]">
                Chat Hub
              </p>
              <h2 className="text-2xl font-semibold">Session conversation</h2>
            </div>
            <SecondaryButton onClick={clearChat}>Clear history</SecondaryButton>
          </div>

          {!messages.length ? (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {[
                "Write content",
                "Create images",
                "Build something",
                "Automate work",
                "Analyse data",
                "Just exploring",
              ].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => void initQuickAction(item)}
                  className="rounded-2xl border border-[var(--border)] bg-white/80 p-4 text-left transition hover:border-[rgba(217,119,6,0.24)] hover:bg-[var(--accent-soft)]"
                >
                  <p className="font-semibold">{item}</p>
                  <p className="mt-2 text-sm text-[var(--muted)]">Prefill and send a quick-start request.</p>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`rounded-2xl border p-4 ${
                    message.role === "user"
                      ? "ml-auto max-w-2xl border-[rgba(217,119,6,0.28)] bg-[var(--accent-soft)]"
                      : message.role === "system"
                        ? "mx-auto max-w-xl border-[var(--border)] bg-white/70 text-center"
                        : "max-w-2xl border-[var(--border)] bg-white/90"
                  }`}
                >
                  <p className="whitespace-pre-wrap text-sm leading-7">{message.content}</p>
                  <div className="mt-3 flex items-center justify-between text-xs text-[var(--muted)]">
                    <span>{formatTime(message.timestamp)}</span>
                    <Badge>~{message.tokens} tok</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-[22px] border border-[var(--border)] bg-white/85 p-4">
            <textarea
              className="pf-textarea min-h-28"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask for content, data analysis, prompt help, or agent ideas..."
            />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <select
                className="pf-select max-w-xs"
                value={activeModelId}
                onChange={(event) => switchModel(event.target.value)}
              >
                {models.map((model) => (
                  <option key={model.modelId} value={model.modelId}>
                    {model.name}
                  </option>
                ))}
              </select>
              <Button
                onClick={() => {
                  void sendMessage(draft);
                  setDraft("");
                }}
                disabled={!draft.trim()}
              >
                Send
              </Button>
            </div>
          </div>
        </Card>
      </section>

      <aside className="space-y-4">
        <Card className="space-y-4 p-4">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--muted)]">
            Quick Actions
          </p>
          {[
            "Create image",
            "Generate Audio",
            "Create video",
            "Create slides",
            "Create Flashcards",
            "Code Generation",
          ].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => void initQuickAction(item)}
              className="w-full rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-3 text-left text-sm transition hover:border-[rgba(217,119,6,0.24)] hover:bg-[var(--accent-soft)]"
            >
              {item}
            </button>
          ))}
        </Card>

        <Card className="space-y-4 p-4">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--muted)]">
            Session Stats
          </p>
          <div className="rounded-2xl bg-white/80 p-4">
            <p className="text-sm text-[var(--muted)]">Total tokens this session</p>
            <p className="mt-2 text-3xl font-semibold">{tokenTotal}</p>
            <p className="mt-1 text-sm text-[var(--muted)]">Estimated cost ${tokenCost.toFixed(4)}</p>
          </div>
          <div className="space-y-3">
            {tokenActivities.map((item) => (
              <div key={item.id} className="rounded-2xl border border-[var(--border)] bg-white/80 p-3 text-sm">
                <p className="font-semibold">{item.agentName}</p>
                <p className="mt-1 text-[var(--muted)]">
                  {item.actionType} · {item.tokens} tok · ${item.cost.toFixed(4)}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </aside>
    </div>
  );
}
