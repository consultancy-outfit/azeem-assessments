import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getFallbackTemplates } from "@/lib/mock-data";

export function DiscoverPage() {
  const templates = getFallbackTemplates();

  return (
    <div className="space-y-6">
      <Card className="space-y-3">
        <Badge variant="accent">Discovery</Badge>
        <h1 className="text-3xl font-semibold">Explore starter paths</h1>
        <p className="max-w-3xl text-sm leading-6 text-[var(--muted)]">
          This page is intentionally calm and information-dense, giving evaluators a safe place to
          browse model families, prompt patterns, and quick starting points.
        </p>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {templates.map((template) => (
          <Card key={template.templateId} className="space-y-3">
            <Badge>{template.category}</Badge>
            <h2 className="text-xl font-semibold">{template.title}</h2>
            <p className="text-sm leading-6 text-[var(--muted)]">{template.systemPrompt}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
