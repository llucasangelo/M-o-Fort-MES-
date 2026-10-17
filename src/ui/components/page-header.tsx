import type { ReactNode } from "react";
import { cn } from "@/ui/lib/cn";
import { Eyebrow, Heading } from "@/ui/primitives/typography";

export type PageHeaderMeta = { label: string; value: ReactNode };

export type PageHeaderProps = {
  title: ReactNode;
  eyebrow?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  /** Key facts shown on the right, e.g. Produto / Versão / Pedido. */
  meta?: readonly PageHeaderMeta[];
  className?: string;
};

export function PageHeader({ title, eyebrow, description, actions, meta, className }: PageHeaderProps) {
  return (
    <header className={cn("flex flex-col gap-4 md:flex-row md:items-end md:justify-between", className)}>
      <div className="min-w-0">
        {eyebrow && <Eyebrow className="mb-1">{eyebrow}</Eyebrow>}
        <Heading level={1} size="xl">
          {title}
        </Heading>
        {description && <p className="mt-1 max-w-2xl text-sm text-fg-muted">{description}</p>}
      </div>
      {(meta || actions) && (
        <div className="flex flex-wrap items-end gap-6">
          {meta && (
            <dl className="flex flex-wrap gap-6">
              {meta.map((item) => (
                <div key={item.label}>
                  <dt>
                    <Eyebrow>{item.label}</Eyebrow>
                  </dt>
                  <dd className="text-base font-bold text-fg">{item.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
      )}
    </header>
  );
}
