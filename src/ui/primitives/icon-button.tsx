import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/ui/lib/cn";

export type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "aria-label"> & {
  /** Required accessible name — icon-only buttons have no visible text. */
  label: string;
  icon: ReactNode;
  variant?: "ghost" | "outline" | "inverse";
  size?: "sm" | "md" | "lg";
};

const variantClass = {
  ghost: "text-fg-muted hover:bg-surface-muted hover:text-fg",
  outline: "border border-border bg-surface text-fg-muted hover:text-fg",
  inverse: "text-fg-inverse-muted hover:bg-surface-inverse-muted hover:text-fg-inverse",
} as const;

const sizeClass = { sm: "size-8", md: "size-10", lg: "size-12" } as const;

export function IconButton({
  label,
  icon,
  variant = "ghost",
  size = "md",
  className,
  type = "button",
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full transition-colors disabled:opacity-50",
        variantClass[variant],
        sizeClass[size],
        className,
      )}
      {...rest}
    >
      {icon}
    </button>
  );
}
