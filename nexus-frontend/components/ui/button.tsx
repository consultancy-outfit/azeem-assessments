import { cn } from "@/lib/cn";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  fullWidth?: boolean;
};

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-[linear-gradient(135deg,var(--accent),var(--accent-strong))] text-white shadow-[0_18px_36px_rgba(217,119,6,0.22)] hover:translate-y-[-1px]",
  secondary: "bg-white text-[var(--text)] border border-[var(--border)] hover:bg-[#fff8ee]",
  ghost: "bg-transparent text-[var(--text)] hover:bg-[rgba(217,119,6,0.08)]",
  danger: "bg-[#fee4e2] text-[var(--danger)] hover:bg-[#ffd9d4]",
};

export function Button({ className, variant = "primary", fullWidth, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60",
        variantClasses[variant],
        fullWidth && "w-full",
        className
      )}
      {...props}
    />
  );
}
