import { Suspense } from "react";
import { ChatHubWorkspace } from "@/components/chat-hub-workspace";

export default function HubRoute() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-[var(--muted)]">Loading NexusAI hub...</div>}>
      <ChatHubWorkspace />
    </Suspense>
  );
}
