import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { AgentTemplate } from "@/store/types";

export function AgentTemplateCard({ template }: { template: AgentTemplate }) {
  return (
    <Card className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-lg font-semibold">{template.title}</p>
          <p className="text-sm text-[var(--muted)]">{template.description}</p>
        </div>
        <Badge>{template.modelId}</Badge>
      </div>
    </Card>
  );
}
