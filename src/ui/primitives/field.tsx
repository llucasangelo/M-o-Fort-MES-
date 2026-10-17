import { useId, type ReactNode } from "react";
import { cn } from "@/ui/lib/cn";

export type FieldControlProps = {
  id: string;
  "aria-describedby": string | undefined;
  invalid: boolean;
  required: boolean | undefined;
};

export type FieldProps = {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  /** Override the generated id (e.g. to target the control in tests or anchors). */
  id?: string;
  className?: string;
  /** Render prop receives the wiring for label, hint and error. */
  children: (control: FieldControlProps) => ReactNode;
};

/** Label + control + hint/error with correct aria wiring. */
export function Field({ label, hint, error, required, id, className, children }: FieldProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const hintId = hint && !error ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={controlId} className="text-sm font-semibold text-fg">
        {label}
        {required && (
          <span aria-hidden className="ml-0.5 text-danger">
            *
          </span>
        )}
      </label>
      {children({ id: controlId, "aria-describedby": describedBy, invalid: Boolean(error), required })}
      {hintId && (
        <p id={hintId} className="text-xs text-fg-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-xs font-medium text-danger-soft-fg">
          {error}
        </p>
      )}
    </div>
  );
}
