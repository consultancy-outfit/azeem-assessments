"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AgentBuilderFlow } from "./agent-builder-flow";
import { useApp } from "@/components/app-provider";

export function AgentsPage() {
  const { agents } = useApp();

  return (
    <div className="space-y-6">
      <Card className="space-y-3">
        <Badge variant="accent">Agent studio</Badge>
        <h1 className="text-3xl font-semibold">Build reusable AI agents</h1>
        <p className="max-w-3xl text-sm leading-6 text-[var(--muted)]">
          Templates and saved agents stay local in this scaffold so the page is demo-safe even
          before backend persistence is connected.
        </p>
      </Card>

      <AgentBuilderFlow />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {agents.map((agent) => (
          <Card key={agent.id} className="space-y-3">
            <p className="text-lg font-semibold">{agent.title}</p>
            <p className="text-sm text-[var(--muted)]">{agent.description}</p>
            <div className="flex flex-wrap gap-2">
              {agent.tools.map((tool) => (
                <Badge key={tool}>{tool}</Badge>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
