import { Badge } from "@/components/ui/badge";

export function TokenBadge({ tokens }: { tokens: number }) {
  return <Badge>{tokens} tok</Badge>;
}
