import { cn } from "@/lib/cn";
import type { ChatMessage } from "@/store/types";

export function MessageBubble({ message }: { message: ChatMessage }) {
  return (
    <div
      className={cn(
        "rounded-3xl px-4 py-3 text-sm leading-6",
        message.role === "user" && "ml-auto max-w-[85%] bg-[var(--accent-soft)]",
        message.role === "assistant" && "max-w-[85%] bg-[#faf6ef]",
        message.role === "system" && "mx-auto max-w-[90%] bg-[#f4efe6] text-center text-[var(--muted)]"
      )}
    >
      {message.content}
    </div>
  );
}
