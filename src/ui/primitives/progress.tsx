import { cn } from "@/ui/lib/cn";
import { formatPercent, toRatio } from "@/ui/lib/format";
import { toneFillClass } from "@/ui/lib/tone";
import type { Tone } from "@/ui/theme/tokens";

export type ProgressBarProps = {
  value: number;
  max?: number;
  /** Accessible name — required because the bar has no text of its own. */
  label: string;
  tone?: Tone;
  size?: "sm" | "md" | "lg";
  /** Shows "62%" to the right of the bar. */
  showValue?: boolean;
  /** Overrides the aria-valuetext, e.g. "120 de 200 peças". */
  valueText?: string;
  className?: string;
};

const heightClass = { sm: "h-1.5", md: "h-2.5", lg: "h-4" } as const;

export function ProgressBar({
  value,
  max = 100,
  label,
  tone = "brand",
  size = "md",
  showValue = false,
  valueText,
  className,
}: ProgressBarProps) {
  const ratio = toRatio(value, max);
  const percent = formatPercent(ratio);
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.min(Math.max(value, 0), max)}
        aria-valuetext={valueText ?? percent}
        className={cn("w-full overflow-hidden rounded-full bg-surface-sunken", heightClass[size])}
      >
        <div
          className={cn("h-full rounded-full transition-[width]", toneFillClass[tone])}
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
      {showValue && (
        <span className="w-10 shrink-0 text-right text-xs font-semibold tabular-nums">{percent}</span>
      )}
    </div>
  );
}
