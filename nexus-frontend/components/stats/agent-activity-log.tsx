"use client";

import { Card } from "@/components/ui/card";
import { useApp } from "@/components/app-provider";

export function AgentActivityLog() {
  const { tokenStats } = useApp();

  return (
    <Card className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
        Recent activity
      </p>
      <div className="space-y-2 text-sm text-[var(--muted)]">
        {tokenStats.slice(0, 5).map((entry) => (
          <div key={entry.id} className="rounded-2xl bg-[#faf6ef] p-3">
            {entry.agentName} - {entry.actionType} - {entry.totalTokens} tok
          </div>
        ))}
      </div>
    </Card>
  );
}
