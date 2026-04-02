"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useNexusAI } from "@/components/app-provider";

const navItems = [
  { href: "/hub", label: "Chat Hub" },
  { href: "/marketplace", label: "Marketplace" },
  { href: "/discover", label: "Discover New" },
  { href: "/agents", label: "Agents" },
];

function formatTokens(tokens: number) {
  if (tokens >= 1000) {
    return `${(tokens / 1000).toFixed(1)}K`;
  }
  return String(tokens);
}

export function NexusShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { tokenTotal, user, isGuest, logout } = useNexusAI();
  const isHome = pathname === "/";

  return (
    <div className="grain min-h-screen">
      <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[rgba(255,250,243,0.9)] backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-4 md:px-7">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent)] text-sm font-semibold text-white shadow-lg">
              ◆
            </div>
            <p className="text-[1.7rem] font-semibold tracking-[-0.05em] text-[#202020]">
              NexusAI
            </p>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm transition ${
                  pathname === item.href && !isHome
                    ? "font-semibold text-[#171717]"
                    : "text-[var(--muted)] hover:text-[#171717]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {isHome ? (
              <>
                <div className="hidden rounded-full border border-[var(--border)] bg-white/90 px-4 py-2 text-sm text-[#2d2d2d] md:block">
                  EN
                </div>
                {user ? (
                  <button
                    type="button"
                    onClick={logout}
                    className="rounded-full border border-[var(--border)] bg-white/90 px-5 py-2.5 text-sm font-medium text-[#2d2d2d]"
                  >
                    Logout
                  </button>
                ) : (
                  <Link
                    href="/login"
                    className="rounded-full border border-[var(--border)] bg-white/90 px-5 py-2.5 text-sm font-medium text-[#2d2d2d]"
                  >
                    Sign in
                  </Link>
                )}
                <Link
                  href="/hub"
                  className="rounded-full bg-[linear-gradient(135deg,var(--accent),var(--accent-strong))] px-6 py-2.5 text-sm font-semibold text-white"
                >
                  Get Started →
                </Link>
              </>
            ) : (
              <>
                <div className="hidden rounded-full border border-[var(--border)] bg-white/80 px-4 py-2 text-sm text-[var(--muted)] md:block">
                  🔢 {formatTokens(tokenTotal)} tok
                </div>
                <div className="rounded-full border border-[var(--border)] bg-white/80 px-4 py-2 text-sm">
                  {user ? user.name : isGuest ? "Guest" : "Visitor"}
                </div>
                {user ? (
                  <button
                    type="button"
                    onClick={logout}
                    className="rounded-full bg-[var(--text)] px-4 py-2 text-sm text-white"
                  >
                    Logout
                  </button>
                ) : (
                  <Link href="/login" className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm text-white">
                    Sign in
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
      </header>
      <main className={isHome ? "" : "mx-auto max-w-7xl px-4 py-6 md:px-6"}>{children}</main>
    </div>
  );
}
