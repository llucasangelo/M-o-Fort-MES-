import { cn } from "@/ui/lib/cn";

/** Loading placeholder; decorative, so hidden from assistive tech. */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden className={cn("block animate-pulse rounded-md bg-surface-sunken", className)} />;
}
