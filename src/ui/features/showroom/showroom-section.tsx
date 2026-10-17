import type { ReactNode } from "react";
import { cn } from "@/ui/lib/cn";
import { Eyebrow, Heading } from "@/ui/primitives/typography";

export type ShowroomSectionProps = {
  id: string;
  eyebrow: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
};

export function ShowroomSection({ id, eyebrow, title, description, children }: ShowroomSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-24 border-t border-border py-12 first:border-t-0 first:pt-0"
    >
      <Eyebrow className="text-accent-soft-fg">{eyebrow}</Eyebrow>
      <Heading id={`${id}-title`} level={2} size="xl" className="mt-1">
        {title}
      </Heading>
      {description && <p className="mt-2 max-w-2xl text-sm text-fg-muted">{description}</p>}
      <div className="mt-8 flex flex-col gap-8">{children}</div>
    </section>
  );
}

export type SpecimenProps = {
  title: string;
  /** Component name(s) shown as code, e.g. "<Button />". */
  name?: string;
  children: ReactNode;
  className?: string;
  /** Darker canvas to show components on the inverse surface. */
  inverse?: boolean;
};

/** One labelled demo box inside a section. */
export function Specimen({ title, name, children, className, inverse = false }: SpecimenProps) {
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-baseline gap-3">
        <h3 className="text-sm font-bold text-fg">{title}</h3>
        {name && <code className="rounded bg-surface-muted px-1.5 py-0.5 text-xs text-fg-muted">{name}</code>}
      </div>
      <div
        className={cn(
          "rounded-lg border border-border p-6",
          inverse ? "bg-surface-inverse" : "bg-surface",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
