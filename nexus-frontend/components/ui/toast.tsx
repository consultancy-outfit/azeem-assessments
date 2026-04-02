import { cn } from "@/lib/cn";

type ToastProps = {
  title: string;
  description?: string;
  variant?: "success" | "error" | "info";
};

const variantClasses: Record<NonNullable<ToastProps["variant"]>, string> = {
  success: "border-[#bbf7d0] bg-[#f0fdf4]",
  error: "border-[#fecaca] bg-[#fef2f2]",
  info: "border-[#fde68a] bg-[#fffbeb]",
};

export function Toast({ title, description, variant = "info" }: ToastProps) {
  return (
    <div className={cn("pf-card w-full max-w-sm border-l-4 p-4", variantClasses[variant])}>
      <p className="font-semibold">{title}</p>
      {description ? <p className="mt-1 text-sm text-[var(--muted)]">{description}</p> : null}
    </div>
  );
}
