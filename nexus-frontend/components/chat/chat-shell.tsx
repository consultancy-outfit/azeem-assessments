"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/components/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function ChatShell() {
  const { models, chatMessages, actions, tokenStats, auth } = useApp();
  const [content, setContent] = useState("Help me scope an MVP for NexusAI.");
  const activeModel = models[0];

  const tokenTotal = useMemo(
    () => tokenStats.reduce((sum, entry) => sum + entry.totalTokens, 0),
    [tokenStats]
  );

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
            Active session
          </p>
          <h2 className="text-xl font-semibold">{activeModel?.name ?? "NexusAI Lite"}</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="accent">{auth.isGuest ? "Guest" : "Signed in"}</Badge>
          <Badge>{tokenTotal} tokens</Badge>
        </div>
      </Card>

      <Card className="space-y-4">
        <div className="space-y-3">
          {chatMessages.length ? (
            chatMessages.map((message) => (
              <div
                key={message.id}
                className={`rounded-3xl px-4 py-3 text-sm leading-6 ${
                  message.role === "user"
                    ? "ml-auto max-w-[85%] bg-[var(--accent-soft)]"
                    : message.role === "system"
                      ? "mx-auto max-w-[90%] bg-[#f4efe6] text-center text-[var(--muted)]"
                      : "max-w-[85%] bg-[#faf6ef]"
                }`}
              >
                {message.content}
              </div>
            ))
          ) : (
            <div className="rounded-3xl border border-dashed border-[var(--border)] p-8 text-center text-sm text-[var(--muted)]">
              No messages yet. Start a conversation to keep the session history live.
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Input value={content} onChange={(event) => setContent(event.target.value)} />
          <Button
            onClick={() => {
              actions.sendMessage(content, activeModel?.modelId);
              setContent("");
            }}
          >
            Send
          </Button>
        </div>
      </Card>
    </div>
  );
}
