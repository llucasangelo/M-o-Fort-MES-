import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn } from "@/ui/lib/cn";
import { Badge } from "@/ui/primitives/badge";
import { Card } from "@/ui/primitives/card";
import type { Tone } from "@/ui/theme/tokens";

export type KpiDelta = {
  /** Pre-formatted, e.g. "12%". */
  value: string;
  direction: "up" | "down" | "flat";
  /** Which direction is good for this metric (scrap going up is bad). */
  goodWhen?: "up" | "down";
  caption?: ReactNode;
};

export type KpiCardProps = {
  label: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  icon?: ReactNode;
  delta?: KpiDelta;
  footer?: ReactNode;
  className?: string;
};

export function deltaTone(delta: KpiDelta): Tone {
  if (delta.direction === "flat") return "neutral";
  const goodWhen = delta.goodWhen ?? "up";
  return delta.direction === goodWhen ? "success" : "danger";
}

const deltaIcon = {
  up: <ArrowUpRight aria-hidden className="size-3.5" />,
  down: <ArrowDownRight aria-hidden className="size-3.5" />,
  flat: <Minus aria-hidden className="size-3.5" />,
} as const;

export function KpiCard({ label, value, unit, icon, delta, footer, className }: KpiCardProps) {
  return (
    <Card as="article" className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-center gap-2 text-sm font-medium text-fg-muted">
        {icon && <span className="text-fg-subtle [&_svg]:size-4">{icon}</span>}
        <span>{label}</span>
      </div>
      <p className="flex items-baseline gap-1.5">
        <span className="text-3xl font-bold tracking-tight text-fg tabular-nums">{value}</span>
        {unit && <span className="text-sm font-semibold text-fg-muted">{unit}</span>}
      </p>
      {(delta || footer) && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-fg-muted">
          {delta && (
            <Badge tone={deltaTone(delta)} size="sm">
              {deltaIcon[delta.direction]}
              {delta.value}
            </Badge>
          )}
          {delta?.caption && <span>{delta.caption}</span>}
          {footer}
        </div>
      )}
    </Card>
  );
}
