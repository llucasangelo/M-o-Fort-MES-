import type { ReactNode } from "react";
import { cn } from "@/ui/lib/cn";

export type KioskShellProps = {
  brand: ReactNode;
  /** Small line above the title, e.g. "Setor". */
  eyebrow?: ReactNode;
  /** What this station is, read from a distance (e.g. the sector name). */
  title: ReactNode;
  /** Right side: operator, switch sector, exit. */
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
};

/**
 * Full-width operator layout without the app sidebar: one big title bar and
 * a content area meant for tablets on the shop floor.
 */
export function KioskShell({ brand, eyebrow, title, aside, children, className }: KioskShellProps) {
  return (
    <div className={cn("flex min-h-full flex-col bg-bg", className)}>
      <header className="flex flex-wrap items-center gap-6 bg-surface-inverse px-6 py-4 text-fg-inverse">
        <div className="shrink-0">{brand}</div>
        <div className="min-w-0 flex-1 text-center">
          {eyebrow && (
            <p className="text-xs font-semibold tracking-[0.16em] text-fg-inverse-muted uppercase">
              {eyebrow}
            </p>
          )}
          <h2 className="text-3xl font-extrabold tracking-tight uppercase">{title}</h2>
        </div>
        {aside && <div className="flex shrink-0 items-center gap-3">{aside}</div>}
      </header>
      <div aria-hidden className="h-1.5 bg-primary" />
      <main className="flex-1 p-6 md:p-8">{children}</main>
    </div>
  );
}
