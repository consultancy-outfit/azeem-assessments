"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useNexusAI } from "@/components/app-provider";
import { Button, Card, SecondaryButton } from "@/components/ui/primitives";

export function AuthPage({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const { login, register } = useNexusAI();
  const [name, setName] = useState("Azeem");
  const [email, setEmail] = useState("builder@example.com");
  const [password, setPassword] = useState("NexusAI123");
  const [confirmPassword, setConfirmPassword] = useState("NexusAI123");

  return (
    <div className="mx-auto max-w-xl">
      <Card className="space-y-4 p-6">
        <h1 className="text-4xl font-semibold">{mode === "login" ? "Sign in" : "Create account"}</h1>
        <p className="text-[var(--muted)]">
          {mode === "login"
            ? "Continue where you left off or keep exploring as a guest."
            : "Register to convert your guest work into a persistent account."}
        </p>
        {mode === "register" ? (
          <input className="pf-input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" />
        ) : null}
        <input className="pf-input" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" />
        <input
          className="pf-input"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Password"
        />
        {mode === "register" ? (
          <input
            className="pf-input"
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Confirm password"
          />
        ) : null}
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={() => {
              if (mode === "login") {
                login(email, password);
              } else if (password === confirmPassword) {
                register(name, email, password);
              }
              router.push("/hub");
            }}
          >
            {mode === "login" ? "Login" : "Register"}
          </Button>
          <SecondaryButton onClick={() => router.push("/hub")}>Continue as Guest</SecondaryButton>
        </div>
      </Card>
    </div>
  );
}
