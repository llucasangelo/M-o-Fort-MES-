import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/ui/lib/cn";

export type CardProps = HTMLAttributes<HTMLElement> & {
  variant?: "default" | "muted" | "inverse";
  as?: "section" | "article" | "div";
  padded?: boolean;
};

const variantClass = {
  default: "border border-border bg-surface text-fg shadow-card",
  muted: "border border-border bg-surface-muted text-fg",
  inverse: "bg-surface-inverse text-fg-inverse",
} as const;

export function Card({ variant = "default", as: Tag = "div", padded = true, className, ...rest }: CardProps) {
  return <Tag className={cn("rounded-lg", variantClass[variant], padded && "p-5", className)} {...rest} />;
}

export type CardHeaderProps = {
  title: ReactNode;
  description?: ReactNode;
  /** Right-aligned slot (actions, filters, menu). */
  action?: ReactNode;
  className?: string;
};

export function CardHeader({ title, description, action, className }: CardHeaderProps) {
  return (
    <div className={cn("mb-4 flex items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        <h3 className="text-base font-bold">{title}</h3>
        {description && <p className="mt-0.5 text-sm text-fg-muted">{description}</p>}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}

export function CardFooter({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mt-5 flex items-center justify-end gap-3 border-t border-border pt-4", className)}>
      {children}
    </div>
  );
}
