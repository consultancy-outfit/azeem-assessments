"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useApp } from "@/components/app-provider";

export function RegisterForm() {
  const router = useRouter();
  const { actions } = useApp();
  const [name, setName] = useState("Prompt Builder");
  const [email, setEmail] = useState("builder@nexusai.app");
  const [password, setPassword] = useState("NexusAI123!");

  return (
    <Card className="mx-auto max-w-xl space-y-5">
      <div className="space-y-2">
        <p className="pf-badge w-fit bg-[var(--accent-soft)] text-[var(--accent-strong)]">Create account</p>
        <h1 className="text-2xl font-semibold">Start building in minutes</h1>
        <p className="text-sm text-[var(--muted)]">
          Registration is mocked in this scaffold, but the full onboarding flow and session state are ready.
        </p>
      </div>
      <div className="space-y-4">
        <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" />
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
            actions.loginDemo(name, email);
            router.push("/hub");
          }}
        >
          <span>+</span>
          Create account
        </Button>
        <Link
          href="/login"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[#fff8ee]"
        >
          Back to sign in <span aria-hidden="true">→</span>
        </Link>
      </div>
    </Card>
  );
}
