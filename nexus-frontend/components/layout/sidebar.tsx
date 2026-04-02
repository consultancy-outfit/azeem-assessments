"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getFallbackModels } from "@/lib/mock-data";

const sideLinks = [
  { href: "/hub", label: "Hub" },
  { href: "/marketplace", label: "Marketplace" },
  { href: "/discover", label: "Discover" },
  { href: "/agents", label: "Agents" },
  { href: "/settings", label: "Settings" },
];

export function Sidebar() {
  const pathname = usePathname();
  const models = getFallbackModels().slice(0, 6);

  return (
    <aside className="pf-card hidden h-fit p-4 lg:block">
      <div className="space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
            Browse
          </p>
          <div className="mt-3 space-y-1">
            {sideLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between rounded-2xl px-3 py-2 text-sm font-medium transition ${
                  pathname === item.href
                    ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                    : "text-[var(--muted)] hover:bg-[#faf6ef] hover:text-[var(--text)]"
                }`}
              >
                <span>{item.label}</span>
                {pathname === item.href ? <span className="text-[var(--accent)]">*</span> : null}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
            Popular models
          </p>
          <div className="mt-3 space-y-2">
            {models.map((model) => (
              <Card key={model.modelId} className="p-3 shadow-none">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">{model.name}</p>
                    <p className="text-xs text-[var(--muted)]">{model.lab}</p>
                  </div>
                  <Badge variant={model.isFree ? "success" : "accent"}>
                    {model.isFree ? "Free" : "$"}
                  </Badge>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
