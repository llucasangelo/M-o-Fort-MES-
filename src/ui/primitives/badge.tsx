import type { ReactNode } from "react";
import { cn } from "@/ui/lib/cn";
import { softToneClass, solidToneClass, toneFillClass } from "@/ui/lib/tone";
import type { Tone } from "@/ui/theme/tokens";

export type BadgeProps = {
  children: ReactNode;
  tone?: Tone;
  variant?: "soft" | "solid";
  /** Leading status dot, as in the IoT reference ("● Online"). */
  dot?: boolean;
  size?: "sm" | "md";
  className?: string;
};

export function Badge({
  children,
  tone = "neutral",
  variant = "soft",
  dot = false,
  size = "md",
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-semibold whitespace-nowrap",
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
        variant === "soft" ? softToneClass[tone] : solidToneClass[tone],
        className,
      )}
    >
      {dot && (
        <span
          aria-hidden
          className={cn("size-1.5 rounded-full", variant === "soft" ? toneFillClass[tone] : "bg-current")}
        />
      )}
      {children}
    </span>
  );
}
