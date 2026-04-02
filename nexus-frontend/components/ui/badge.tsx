import { cn } from "@/lib/cn";

type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "accent" | "success" | "warning";
};

const variantClasses: Record<NonNullable<BadgeProps["variant"]>, string> = {
  default: "bg-white text-[var(--muted)] border border-[var(--border)]",
  accent: "bg-[var(--accent-soft)] text-[var(--accent-strong)] border border-[rgba(217,119,6,0.18)]",
  success: "bg-[#ecfdf3] text-[var(--success)] border border-[#bbf7d0]",
  warning: "bg-[#fff4d6] text-[#b54708] border border-[#fedf89]",
};

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return <span className={cn("pf-badge", variantClasses[variant], className)} {...props} />;
}
