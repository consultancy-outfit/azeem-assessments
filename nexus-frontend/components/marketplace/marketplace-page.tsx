import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ModelGrid } from "@/components/models/model-grid";
import { getFallbackModels } from "@/lib/mock-data";

export function MarketplacePage() {
  const highlighted = getFallbackModels().slice(0, 3);

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
          Marketplace
        </p>
        <h1 className="text-3xl font-semibold">Discover models with clear pricing and context</h1>
        <p className="max-w-3xl text-sm leading-6 text-[var(--muted)]">
          The scaffold ships with mock data so the page stays useful even before the backend is
          connected. Filters, model cards, and comparisons can be expanded from here.
        </p>
        <div className="flex flex-wrap gap-2">
          <Badge variant="accent">Light theme</Badge>
          <Badge>Fallback-ready</Badge>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        {highlighted.map((model) => (
          <Card key={model.modelId}>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
              {model.lab}
            </p>
            <h3 className="mt-2 text-lg font-semibold">{model.name}</h3>
            <p className="mt-2 text-sm text-[var(--muted)]">{model.description}</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm font-semibold">${model.inputPricePer1M}/1M in</span>
              <Button variant="secondary" type="button">
                View details
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <ModelGrid />
    </div>
  );
}
