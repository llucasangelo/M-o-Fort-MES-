import type { ReactNode } from "react";
import { cn } from "@/ui/lib/cn";
import { formatPercent, toRatio } from "@/ui/lib/format";
import { toneStrokeClass } from "@/ui/lib/tone";
import type { Tone } from "@/ui/theme/tokens";

export type ProgressRingProps = {
  value: number;
  max?: number;
  label: string;
  /** Small caption under the percentage, e.g. "concluído". */
  caption?: ReactNode;
  tone?: Tone;
  size?: number;
  className?: string;
};

/** Circular gauge (IoT reference "Avg Health"). */
export function ProgressRing({
  value,
  max = 100,
  label,
  caption,
  tone = "brand",
  size = 96,
  className,
}: ProgressRingProps) {
  const ratio = toRatio(value, max);
  const stroke = 8;
  const radius = 50 - stroke / 2;
  const circumference = 2 * Math.PI * radius;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(Math.max(value, 0), max)}
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-surface-sunken"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - ratio)}
          className={cn("transition-[stroke-dashoffset]", toneStrokeClass[tone])}
        />
      </svg>
      <span className="relative flex flex-col items-center leading-tight">
        <span className="text-lg font-bold tabular-nums">{formatPercent(ratio)}</span>
        {caption && <span className="text-[10px] text-fg-muted">{caption}</span>}
      </span>
    </div>
  );
}
