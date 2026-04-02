"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/components/app-provider";
import { Badge } from "@/components/ui/badge";

const navItems = [
  { href: "/hub", label: "Hub" },
  { href: "/marketplace", label: "Marketplace" },
  { href: "/discover", label: "Discover" },
  { href: "/agents", label: "Agents" },
  { href: "/settings", label: "Settings" },
];

export function Navbar() {
  const pathname = usePathname();
  const { auth, tokenStats, actions } = useApp();
  const tokenTotal = tokenStats.reduce((sum, entry) => sum + entry.totalTokens, 0);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[rgba(247,244,239,0.88)] backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-4 px-4 py-3 lg:px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--accent),#fbbf24)] text-sm font-semibold text-white shadow-[0_16px_30px_rgba(217,119,6,0.24)]">
            NA
          </span>
          <div>
            <p className="text-sm font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
              NexusAI
            </p>
            <p className="text-xs text-[var(--muted)]">Light-theme discovery studio</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                pathname === item.href
                  ? "bg-white text-[var(--accent-strong)] shadow-sm"
                  : "text-[var(--muted)] hover:bg-white hover:text-[var(--text)]"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Badge variant="accent">{auth.isGuest ? "Guest" : auth.user?.name ?? "User"}</Badge>
          <Badge>{tokenTotal} tok</Badge>
          {auth.isGuest ? (
            <Link
              href="/login"
              className="hidden rounded-full border border-[var(--border)] bg-white px-4 py-2 text-sm font-semibold text-[var(--text)] transition hover:bg-[#fff8ee] sm:inline-flex"
            >
              Sign in
            </Link>
          ) : (
            <button
              type="button"
              onClick={actions.logout}
              className="hidden rounded-full border border-[var(--border)] bg-white px-4 py-2 text-sm font-semibold text-[var(--text)] transition hover:bg-[#fff8ee] sm:inline-flex"
            >
              Logout
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
