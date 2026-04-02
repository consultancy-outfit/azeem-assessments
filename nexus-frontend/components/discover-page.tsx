"use client";

import { useNexusAI } from "@/components/app-provider";
import { Badge, Card } from "@/components/ui/primitives";

export function DiscoverPage() {
  const { featuredModels } = useNexusAI();

  return (
    <div className="space-y-6">
      <Card className="space-y-4 p-6">
        <Badge>Research Feed</Badge>
        <h1 className="text-4xl font-semibold">Discover New</h1>
        <p className="max-w-3xl text-[var(--muted)]">
          Fresh model launches, benchmark highlights, and quick guidance for builders comparing labs.
        </p>
      </Card>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {featuredModels.map((model, index) => (
          <Card key={model.modelId} className="space-y-4 p-5">
            <Badge>{index % 2 === 0 ? "Just Released" : "Trending"}</Badge>
            <h2 className="text-2xl font-semibold">{model.name}</h2>
            <p className="text-sm text-[var(--muted)]">{model.lab}</p>
            <p className="text-sm leading-7 text-[var(--muted)]">{model.description}</p>
            <div className="grid gap-2 sm:grid-cols-3">
              <div className="rounded-xl bg-white/80 p-3 text-sm">MMLU {model.benchmarks.MMLU}</div>
              <div className="rounded-xl bg-white/80 p-3 text-sm">HE {model.benchmarks.HumanEval}</div>
              <div className="rounded-xl bg-white/80 p-3 text-sm">MATH {model.benchmarks.MATH}</div>
            </div>
          </Card>
        ))}
      </section>
    </div>
  );
}
