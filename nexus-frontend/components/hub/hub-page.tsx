import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PromptBuilderFlow } from "@/components/prompt/prompt-builder-flow";
import { ChatShell } from "@/components/chat/chat-shell";
import { TokenStatsPanel } from "@/components/stats/token-stats-panel";

export function HubPage() {
  return (
    <div className="space-y-6">
      <Card className="space-y-3">
        <Badge variant="accent">Workspace hub</Badge>
        <h1 className="text-3xl font-semibold">Prompt building and chat in one flow</h1>
        <p className="max-w-3xl text-sm leading-6 text-[var(--muted)]">
          This is the main evaluation surface: prompt creation, model-aware chat, and token stats
          all stay in sync using the mock-backed client provider.
        </p>
      </Card>

      <PromptBuilderFlow />
      <ChatShell />
      <TokenStatsPanel />
    </div>
  );
}
