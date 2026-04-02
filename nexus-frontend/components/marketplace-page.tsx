"use client";

import { useMemo, useState } from "react";
import { useNexusAI } from "@/components/app-provider";
import { Badge, Card } from "@/components/ui/primitives";

export function MarketplacePage() {
  const { models } = useNexusAI();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const filtered = useMemo(() => {
    return models.filter((model) => {
      const matchesSearch =
        !search ||
        model.name.toLowerCase().includes(search.toLowerCase()) ||
        model.description.toLowerCase().includes(search.toLowerCase());
      const matchesCategory =
        category === "All" || model.category.some((item) => item.toLowerCase() === category.toLowerCase());
      return matchesSearch && matchesCategory;
    });
  }, [category, models, search]);

  return (
    <div className="space-y-6">
      <Card className="space-y-4 p-6">
        <Badge>Discover 525+ AI Models</Badge>
        <h1 className="text-4xl font-semibold tracking-tight">Marketplace</h1>
        <p className="max-w-3xl text-[var(--muted)]">
          Search, filter, and compare model options with graceful fallback data when the backend is unavailable.
        </p>
        <div className="grid gap-3 md:grid-cols-[1fr_auto]">
          <input
            className="pf-input"
            placeholder="Search model, lab, use case, or description"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select className="pf-select md:w-56" value={category} onChange={(event) => setCategory(event.target.value)}>
            {["All", "language", "vision", "code", "image", "audio", "open source"].map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((model) => (
          <Card key={model.modelId} className="space-y-4 p-5">
            <div className="flex items-center justify-between">
              <Badge>{model.lab}</Badge>
              <Badge>{model.isOpenSource ? "Open Source" : "Commercial"}</Badge>
            </div>
            <div>
              <h2 className="text-2xl font-semibold">{model.name}</h2>
              <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{model.description}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge>{model.contextWindow.toLocaleString()} ctx</Badge>
              <Badge>${model.inputPricePer1M.toFixed(2)}/1M in</Badge>
              <Badge>{model.rating.toFixed(1)}★</Badge>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {model.useCases.slice(0, 4).map((tag) => (
                <div key={tag} className="rounded-xl border border-[var(--border)] bg-white/80 px-3 py-2 text-sm">
                  {tag}
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
