"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useApp } from "@/components/app-provider";

export function LoginForm() {
  const router = useRouter();
  const { actions } = useApp();
  const [email, setEmail] = useState("demo@nexusai.app");
  const [password, setPassword] = useState("NexusAI123!");

  return (
    <Card className="mx-auto max-w-xl space-y-5">
      <div className="space-y-2">
        <p className="pf-badge w-fit bg-[var(--accent-soft)] text-[var(--accent-strong)]">
          <span>✦</span> Welcome back
        </p>
        <h1 className="text-2xl font-semibold">Sign in to your workspace</h1>
        <p className="text-sm text-[var(--muted)]">
          Continue with a guest session, or use the demo credentials to restore the full interface.
        </p>
      </div>
      <div className="space-y-4">
        <Input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" />
        <Input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Password"
        />
      </div>
      <div className="flex flex-wrap gap-3">
        <Button
          onClick={() => {
            actions.loginDemo("Demo Builder", email);
            router.push("/hub");
          }}
        >
          <span>→</span>
          Sign in
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            actions.initGuestSession();
            router.push("/hub");
          }}
        >
          Continue as guest
        </Button>
      </div>
      <p className="text-sm text-[var(--muted)]">
        New here?{" "}
        <Link href="/register" className="font-semibold text-[var(--accent-strong)]">
          Create an account <span aria-hidden="true">→</span>
        </Link>
      </p>
    </Card>
  );
}
