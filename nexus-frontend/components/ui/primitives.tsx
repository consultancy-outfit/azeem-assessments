"use client";

import { PropsWithChildren } from "react";

export function Card({
  children,
  className = "",
}: PropsWithChildren<{ className?: string }>) {
  return <div className={`pf-card ${className}`}>{children}</div>;
}

export function Button({
  children,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`rounded-2xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(217,119,6,0.18)] transition hover:bg-[var(--accent-strong)] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`rounded-2xl border border-[var(--border)] bg-white/90 px-4 py-3 text-sm font-semibold text-[var(--text)] transition hover:border-[rgba(217,119,6,0.3)] hover:bg-[var(--accent-soft)] ${className}`}
    >
      {children}
    </button>
  );
}

export function Badge({
  children,
  className = "",
}: PropsWithChildren<{ className?: string }>) {
  return <span className={`pf-badge ${className}`}>{children}</span>;
}
