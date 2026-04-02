"use client";

import { Card } from "@/components/ui/card";
import { useApp } from "@/components/app-provider";

export function TokenStatsPanel() {
  const { tokenStats } = useApp();
  const total = tokenStats.reduce((sum, entry) => sum + entry.totalTokens, 0);
  const cost = tokenStats.reduce((sum, entry) => sum + entry.estimatedCostUSD, 0);

  return (
    <Card className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
          Session token usage
        </p>
        <h2 className="text-xl font-semibold">{total} tokens</h2>
        <p className="text-sm text-[var(--muted)]">Estimated cost: ${cost.toFixed(4)}</p>
      </div>
      <div className="space-y-3">
        {tokenStats.slice(0, 5).map((entry) => (
          <div key={entry.id} className="rounded-2xl bg-[#faf6ef] p-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold">{entry.agentName}</span>
              <span className="text-[var(--muted)]">{entry.totalTokens} tok</span>
            </div>
            <div className="mt-2 h-2 rounded-full bg-white">
              <div
                className="h-full rounded-full bg-[linear-gradient(135deg,var(--accent),#fbbf24)]"
                style={{ width: `${Math.min(100, (entry.totalTokens / Math.max(total, 1)) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
