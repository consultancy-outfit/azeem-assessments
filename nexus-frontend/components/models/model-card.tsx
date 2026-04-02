import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { ModelRecord } from "@/store/types";

export function ModelCard({ model }: { model: ModelRecord }) {
  return (
    <Card className="flex h-full flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
              {model.lab}
            </p>
            <h3 className="text-lg font-semibold">{model.name}</h3>
          </div>
          <Badge variant={model.isFree ? "success" : "accent"}>{model.isFree ? "Free" : "Paid"}</Badge>
        </div>
        <p className="text-sm leading-6 text-[var(--muted)]">{model.description}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {model.tags.slice(0, 3).map((tag) => (
          <Badge key={tag}>{tag}</Badge>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2 text-xs text-[var(--muted)]">
        <div className="rounded-2xl bg-[#faf6ef] p-3">
          <p className="font-semibold text-[var(--text)]">{model.contextWindow.toLocaleString()}</p>
          <p>Context</p>
        </div>
        <div className="rounded-2xl bg-[#faf6ef] p-3">
          <p className="font-semibold text-[var(--text)]">{model.rating.toFixed(1)}</p>
          <p>Rating</p>
        </div>
        <div className="rounded-2xl bg-[#faf6ef] p-3">
          <p className="font-semibold text-[var(--text)]">{model.speed}</p>
          <p>Speed</p>
        </div>
      </div>
    </Card>
  );
}
