"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/app-provider";

export function AuthGuard({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();
  const { auth, ready } = useApp();

  useEffect(() => {
    if (!ready) {
      return;
    }

    if (!auth.sessionId) {
      router.replace("/login");
    }
  }, [auth.sessionId, ready, router]);

  if (!ready || !auth.sessionId) {
    return <div className="p-6 text-sm text-[var(--muted)]">Loading your session...</div>;
  }

  return <>{children}</>;
}
