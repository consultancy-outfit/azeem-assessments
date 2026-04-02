"use client";

import { useState } from "react";
import { useNexusAI } from "@/components/app-provider";
import { Badge, Button, Card } from "@/components/ui/primitives";

export function AgentsPage() {
  const { agentDrafts, availableAgentTemplates, models, saveAgent } = useNexusAI();
  const [name, setName] = useState("My Builder Agent");
  const [modelId, setModelId] = useState(models[0]?.modelId ?? "gpt-5.4");
  const [systemPrompt, setSystemPrompt] = useState(
    "You are a reliable AI teammate. Ask clarifying questions only when necessary and produce structured outputs.",
  );
  const [memoryType, setMemoryType] = useState("conversation history");
  const [tools, setTools] = useState(["web search", "memory"]);

  return (
    <div className="space-y-6">
      <Card className="space-y-4 p-6">
        <Badge>Build AI Agents</Badge>
        <h1 className="text-4xl font-semibold">Agent Builder</h1>
        <p className="max-w-3xl text-[var(--muted)]">
          Choose a model, define a system prompt, set memory behavior, and save reusable agent drafts.
        </p>
      </Card>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {availableAgentTemplates.map((template) => (
          <Card key={template.templateId} className="space-y-4 p-5">
            <div className="flex items-center justify-between">
              <p className="text-lg font-semibold">{template.title}</p>
              <Badge>{template.icon}</Badge>
            </div>
            <p className="text-sm leading-7 text-[var(--muted)]">{template.description}</p>
            <div className="flex flex-wrap gap-2">
              {template.tools.map((tool) => (
                <Badge key={tool}>{tool}</Badge>
              ))}
            </div>
          </Card>
        ))}
      </section>

      <Card className="space-y-4 p-6">
        <h2 className="text-2xl font-semibold">Create a new agent</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <input className="pf-input" value={name} onChange={(event) => setName(event.target.value)} />
          <select className="pf-select" value={modelId} onChange={(event) => setModelId(event.target.value)}>
            {models.map((model) => (
              <option key={model.modelId} value={model.modelId}>
                {model.name}
              </option>
            ))}
          </select>
        </div>
        <textarea
          className="pf-textarea min-h-36"
          value={systemPrompt}
          onChange={(event) => setSystemPrompt(event.target.value)}
        />
        <div className="grid gap-3 md:grid-cols-2">
          <select className="pf-select" value={memoryType} onChange={(event) => setMemoryType(event.target.value)}>
            {["none", "conversation history", "vector store"].map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <input
            className="pf-input"
            value={tools.join(", ")}
            onChange={(event) =>
              setTools(
                event.target.value
                  .split(",")
                  .map((item) => item.trim())
                  .filter(Boolean),
              )
            }
            placeholder="web search, file upload, memory"
          />
        </div>
        <Button
          onClick={() =>
            saveAgent({
              name,
              description: "Custom saved agent",
              modelId,
              tools,
              memoryType,
              systemPrompt,
            })
          }
        >
          Save Agent
        </Button>
      </Card>

      <section className="grid gap-4 md:grid-cols-2">
        {agentDrafts.map((agent) => (
          <Card key={agent.id} className="space-y-3 p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold">{agent.name}</h3>
              <Badge>{agent.modelId}</Badge>
            </div>
            <p className="text-sm leading-7 text-[var(--muted)]">{agent.systemPrompt}</p>
            <div className="flex flex-wrap gap-2">
              {agent.tools.map((tool) => (
                <Badge key={tool}>{tool}</Badge>
              ))}
              <Badge>{agent.memoryType}</Badge>
            </div>
          </Card>
        ))}
      </section>
    </div>
  );
}
