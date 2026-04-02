import { cn } from "@/lib/cn";

type PageWrapperProps = {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
};

export function PageWrapper({ title, subtitle, children, actions, className }: PageWrapperProps) {
  return (
    <section className={cn("pf-fade-in space-y-5", className)}>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--muted)]">
            NexusAI
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--text)] md:text-4xl">
            {title}
          </h1>
          {subtitle ? <p className="max-w-3xl text-sm leading-6 text-[var(--muted)]">{subtitle}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}
