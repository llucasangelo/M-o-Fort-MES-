import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/ui/lib/cn";

const controlBase =
  "w-full rounded-md border bg-surface text-fg placeholder:text-fg-subtle transition-colors " +
  "focus:border-focus focus:outline-none focus:ring-2 focus:ring-focus/30 " +
  "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-fg-subtle";

/** xl: big numeric entry on the operator kiosk (e.g. final count). */
const controlSize = {
  md: "h-10 px-3 text-sm",
  lg: "h-12 px-4 text-base",
  xl: "h-16 px-4 text-3xl font-bold tabular-nums",
} as const;
export type ControlSize = keyof typeof controlSize;

function stateClass(invalid: boolean | undefined) {
  return invalid ? "border-danger focus:border-danger focus:ring-danger/30" : "border-border-strong";
}

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  invalid?: boolean;
  controlSize?: ControlSize;
  /** Unit or affix shown inside the field, e.g. "mm", "un". */
  suffix?: ReactNode;
};

export function Input({ invalid, controlSize: size = "md", suffix, className, ...rest }: InputProps) {
  const input = (
    <input
      aria-invalid={invalid || undefined}
      className={cn(
        controlBase,
        controlSize[size],
        stateClass(invalid),
        suffix ? "pr-12" : undefined,
        className,
      )}
      {...rest}
    />
  );
  if (!suffix) return input;
  return (
    <div className="relative w-full">
      {input}
      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-semibold text-fg-subtle">
        {suffix}
      </span>
    </div>
  );
}

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean };

export function Textarea({ invalid, className, rows = 3, ...rest }: TextareaProps) {
  return (
    <textarea
      rows={rows}
      aria-invalid={invalid || undefined}
      className={cn(controlBase, "px-3 py-2 text-sm", stateClass(invalid), className)}
      {...rest}
    />
  );
}

export type SelectOption = { value: string; label: string; disabled?: boolean };

export type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "size" | "children"> & {
  options: readonly SelectOption[];
  placeholder?: string;
  invalid?: boolean;
  controlSize?: ControlSize;
};

export function Select({
  options,
  placeholder,
  invalid,
  controlSize: size = "md",
  className,
  ...rest
}: SelectProps) {
  return (
    <select
      aria-invalid={invalid || undefined}
      className={cn(controlBase, controlSize[size], stateClass(invalid), "appearance-auto pr-8", className)}
      {...rest}
    >
      {placeholder !== undefined && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {options.map((option) => (
        <option key={option.value} value={option.value} disabled={option.disabled}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
