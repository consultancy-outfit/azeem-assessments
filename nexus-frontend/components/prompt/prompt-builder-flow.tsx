"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ModelCard } from "@/components/models/model-card";
import { estimateTokens } from "@/utils/tokenCounter";

const steps = [
  "What would you like to do today?",
  "Who is this for?",
  "How comfortable are you with tech?",
  "Give us one more detail",
  "Generate your prompt",
];

export function PromptBuilderFlow() {
  const router = useRouter();
  const { templates, models, actions } = useApp();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({
    useCase: "write",
    audience: "team",
    experience: "beginner",
    followUp: "social post",
  });
  const [prompt, setPrompt] = useState("");

  const template = templates[0];
  const generatedPrompt =
    prompt ||
    [
      template?.systemPrompt ?? "You are a helpful assistant.",
      template?.userPromptTemplate
        ?.replace("{{outputType}}", answers.useCase)
        .replace("{{audience}}", answers.audience)
        .replace("{{topic}}", answers.followUp)
        .replace("{{tone}}", answers.experience)
        .replace("{{stack}}", answers.followUp)
        .replace("{{dataset}}", answers.followUp),
    ]
      .filter(Boolean)
      .join(" ");

  const suggestedModels = models.slice(0, 3);
  const estimated = estimateTokens(generatedPrompt);

  return (
    <Card className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
            Guided flow
          </p>
          <h2 className="text-xl font-semibold">{steps[step]}</h2>
        </div>
        <Badge variant="accent">Step {step + 1} / 5</Badge>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-[#f1ece3]">
        <div className="h-full rounded-full bg-[linear-gradient(135deg,var(--accent),#fbbf24)]" style={{ width: `${((step + 1) / 5) * 100}%` }} />
      </div>

      {step === 0 ? (
        <div className="grid gap-3 md:grid-cols-2">
          {[
            ["write", "Write content"],
            ["build", "Build something"],
            ["analyze", "Analyze data"],
            ["automate", "Automate work"],
          ].map(([value, label]) => (
            <button
              key={value}
              className={`rounded-3xl border p-4 text-left transition ${
                answers.useCase === value
                  ? "border-[rgba(217,119,6,0.35)] bg-[var(--accent-soft)]"
                  : "border-[var(--border)] bg-white hover:border-[rgba(217,119,6,0.18)]"
              }`}
              onClick={() => {
                setAnswers((current) => ({ ...current, useCase: value }));
                setStep(1);
              }}
            >
              <p className="text-base font-semibold">{label}</p>
              <p className="text-sm text-[var(--muted)]">A quick starting point for NexusAI.</p>
            </button>
          ))}
        </div>
      ) : null}

      {step === 1 ? (
        <div className="grid gap-3 md:grid-cols-3">
          {["just me", "team", "company"].map((audience) => (
            <button
              key={audience}
              className={`rounded-3xl border p-4 text-left transition ${
                answers.audience === audience
                  ? "border-[rgba(217,119,6,0.35)] bg-[var(--accent-soft)]"
                  : "border-[var(--border)] bg-white hover:border-[rgba(217,119,6,0.18)]"
              }`}
              onClick={() => {
                setAnswers((current) => ({ ...current, audience }));
                setStep(2);
              }}
            >
              <p className="text-base font-semibold capitalize">{audience}</p>
            </button>
          ))}
        </div>
      ) : null}

      {step === 2 ? (
        <div className="grid gap-3 md:grid-cols-2">
          {["beginner", "developer", "researcher", "mixed"].map((experience) => (
            <button
              key={experience}
              className={`rounded-3xl border p-4 text-left transition ${
                answers.experience === experience
                  ? "border-[rgba(217,119,6,0.35)] bg-[var(--accent-soft)]"
                  : "border-[var(--border)] bg-white hover:border-[rgba(217,119,6,0.18)]"
              }`}
              onClick={() => {
                setAnswers((current) => ({ ...current, experience }));
                setStep(3);
              }}
            >
              <p className="text-base font-semibold capitalize">{experience}</p>
            </button>
          ))}
        </div>
      ) : null}

      {step === 3 ? (
        <div className="space-y-3">
          <Input
            value={answers.followUp}
            onChange={(event) => setAnswers((current) => ({ ...current, followUp: event.target.value }))}
            placeholder="What should the prompt include?"
          />
          <div className="flex gap-3">
            <Button type="button" variant="secondary" onClick={() => setStep(2)}>
              Back
            </Button>
            <Button type="button" onClick={() => setStep(4)}>
              Continue
            </Button>
          </div>
        </div>
      ) : null}

      {step === 4 ? (
        <div className="space-y-4">
          <Textarea
            value={generatedPrompt}
            onChange={(event) => setPrompt(event.target.value)}
            className="min-h-48"
          />
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="accent">~{estimated} tokens</Badge>
            <Badge>{templates[0]?.title ?? "Prompt"}</Badge>
            <Button
              onClick={() => {
                actions.generatePrompt(answers);
                actions.sendMessage(generatedPrompt, models[0]?.modelId);
                router.push("/hub");
              }}
            >
              Run in chat
            </Button>
            <Button variant="secondary" type="button" onClick={() => setStep(3)}>
              Edit
            </Button>
          </div>
          <div className="grid gap-3 xl:grid-cols-3">
            {suggestedModels.map((model) => (
              <ModelCard key={model.modelId} model={model} />
            ))}
          </div>
        </div>
      ) : null}

      {step > 0 && step < 4 ? (
        <div className="flex justify-between">
          <Button variant="secondary" type="button" onClick={() => setStep((current) => Math.max(0, current - 1))}>
            Back
          </Button>
          <Button type="button" onClick={() => setStep((current) => Math.min(4, current + 1))}>
            Next
          </Button>
        </div>
      ) : null}
    </Card>
  );
}
