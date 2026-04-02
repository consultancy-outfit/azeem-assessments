"use client";

import Link from "next/link";
import { useNexusAI } from "@/components/app-provider";
import { Badge, Button, Card, SecondaryButton } from "@/components/ui/primitives";

export function LandingPage() {
  const { featuredModels } = useNexusAI();

  return (
    <div className="space-y-8">
      <section className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        <Card className="overflow-hidden px-6 py-8 md:px-8">
          <div className="space-y-5">
            <Badge>525+ Models · 82K Builders · 28 Labs</Badge>
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight md:text-6xl">
              NexusAI helps you discover models, build prompts, and ship smarter AI workflows.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-[var(--muted)]">
              Inspired by the NexusAI flow, rebuilt here with a cleaner light theme, persistent guest sessions, connected chat and prompt flows, and dummy-safe fallback data.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/hub">
                <Button>Get Started Free</Button>
              </Link>
              <Link href="/marketplace">
                <SecondaryButton>Browse Models</SecondaryButton>
              </Link>
            </div>
          </div>
        </Card>

        <Card className="space-y-4 px-6 py-8">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--muted)]">
            Guided Discovery
          </p>
          <div className="grid gap-3">
            {[
              "Guest session auto-starts and survives reloads",
              "Prompt builder recommends the best-fit models",
              "Chat hub preserves history when switching models",
              "Marketplace and agent builder stay usable if APIs fail",
            ].map((item) => (
              <div key={item} className="rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-4 text-sm text-[var(--text)]">
                {item}
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          ["Prompt Builder", "Step-by-step flow that turns simple answers into usable prompts."],
          ["Chat Hub", "Switch models mid-conversation without losing context or history."],
          ["Marketplace", "Filter by lab, price, rating, and use case to compare models quickly."],
          ["Agent Builder", "Start from templates or build custom agents with memory and tool settings."],
        ].map(([title, description]) => (
          <Card key={title} className="px-5 py-5">
            <p className="text-lg font-semibold">{title}</p>
            <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{description}</p>
          </Card>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--muted)]">
              Featured Models
            </p>
            <h2 className="text-2xl font-semibold">Trending now</h2>
          </div>
          <Link href="/marketplace" className="text-sm font-semibold text-[var(--accent)]">
            Browse all →
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {featuredModels.slice(0, 6).map((model) => (
            <Card key={model.modelId} className="px-5 py-5">
              <div className="flex items-center justify-between">
                <Badge>{model.lab}</Badge>
                <Badge>{model.rating.toFixed(1)}★</Badge>
              </div>
              <h3 className="mt-4 text-xl font-semibold">{model.name}</h3>
              <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{model.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {model.useCases.slice(0, 3).map((tag) => (
                  <Badge key={tag}>{tag}</Badge>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
