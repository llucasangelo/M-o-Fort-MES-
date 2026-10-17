import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/ui/lib/cn";

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: ReactNode;
  description?: ReactNode;
};

export function Checkbox({ label, description, className, disabled, ...rest }: CheckboxProps) {
  return (
    <label
      className={cn("flex items-start gap-3 text-sm", disabled ? "opacity-60" : "cursor-pointer", className)}
    >
      <input
        type="checkbox"
        disabled={disabled}
        className="mt-0.5 size-4 shrink-0 rounded border-border-strong accent-[var(--secondary)]"
        {...rest}
      />
      <span>
        <span className="font-medium text-fg">{label}</span>
        {description && <span className="block text-xs text-fg-muted">{description}</span>}
      </span>
    </label>
  );
}

export type SwitchProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "role"> & {
  label: ReactNode;
  description?: ReactNode;
};

/** Native checkbox exposed as role="switch" — works without client JS. */
export function Switch({ label, description, className, disabled, ...rest }: SwitchProps) {
  return (
    <label
      className={cn(
        "flex items-center justify-between gap-4 text-sm",
        disabled ? "opacity-60" : "cursor-pointer",
        className,
      )}
    >
      <span>
        <span className="font-medium text-fg">{label}</span>
        {description && <span className="block text-xs text-fg-muted">{description}</span>}
      </span>
      <span className="relative inline-flex shrink-0">
        <input type="checkbox" role="switch" disabled={disabled} className="peer sr-only" {...rest} />
        <span
          aria-hidden
          className={cn(
            "h-6 w-11 rounded-full bg-border-strong transition-colors",
            "peer-checked:bg-secondary peer-focus-visible:ring-2 peer-focus-visible:ring-focus peer-focus-visible:ring-offset-2",
          )}
        />
        <span
          aria-hidden
          className="absolute top-1 left-1 size-4 rounded-full bg-white shadow-card transition-transform peer-checked:translate-x-5"
        />
      </span>
    </label>
  );
}
