"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/components/app-provider";

export function AgentBuilderFlow() {
  const { actions, models } = useApp();
  const [name, setName] = useState("Research Copilot");
  const [systemPrompt, setSystemPrompt] = useState(
    "You are a concise research assistant that collects evidence and summarizes it clearly."
  );

  return (
    <Card className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
          Agent builder
        </p>
        <h2 className="text-xl font-semibold">Create a reusable AI agent</h2>
      </div>
      <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Agent name" />
      <Textarea
        value={systemPrompt}
        onChange={(event) => setSystemPrompt(event.target.value)}
        className="min-h-40"
      />
      <div className="flex flex-wrap gap-3">
        <Button
          onClick={() => {
            actions.saveAgent(name, models[0]?.modelId ?? "gpt-4o");
          }}
        >
          Save agent
        </Button>
        <Button variant="secondary" type="button">
          Test playground
        </Button>
      </div>
    </Card>
  );
}
