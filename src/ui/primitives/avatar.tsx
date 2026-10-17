import { cn } from "@/ui/lib/cn";
import { initials } from "@/ui/lib/format";

const sizeClass = { sm: "size-8 text-xs", md: "size-10 text-sm", lg: "size-12 text-base" } as const;

export type AvatarProps = {
  name: string;
  size?: keyof typeof sizeClass;
  className?: string;
};

/** Initials avatar — no external images, works offline on the shop floor. */
export function Avatar({ name, size = "md", className }: AvatarProps) {
  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-brand-soft font-bold text-brand-soft-fg",
        sizeClass[size],
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
