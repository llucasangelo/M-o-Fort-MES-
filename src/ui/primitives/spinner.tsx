import { cn } from "@/ui/lib/cn";

const sizeClass = { sm: "size-4 border-2", md: "size-6 border-2", lg: "size-10 border-[3px]" } as const;

export type SpinnerProps = {
  size?: keyof typeof sizeClass;
  /** Accessible label; pass null when a parent already announces busy state. */
  label?: string | null;
  className?: string;
};

export function Spinner({ size = "md", label = "Carregando", className }: SpinnerProps) {
  return (
    <span
      role={label ? "status" : undefined}
      aria-label={label ?? undefined}
      aria-hidden={label ? undefined : true}
      className={cn(
        "inline-block animate-spin rounded-full border-current border-r-transparent",
        sizeClass[size],
        className,
      )}
    />
  );
}
