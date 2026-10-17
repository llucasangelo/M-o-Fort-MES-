import type { ReactNode } from "react";
import { cn } from "@/ui/lib/cn";

export type BrandMarkProps = { name: string; tagline?: string; icon?: ReactNode };

/** Product wordmark. Name/tagline come from configuration, not hard-coded. */
export function BrandMark({ name, tagline, icon }: BrandMarkProps) {
  return (
    <div className="flex items-center gap-3">
      {icon && (
        <span className="flex size-10 items-center justify-center rounded-md bg-primary text-primary-fg [&_svg]:size-6">
          {icon}
        </span>
      )}
      <div className="leading-tight">
        <p className="text-lg font-extrabold tracking-tight text-fg-inverse uppercase">{name}</p>
        {tagline && (
          <p className="text-[11px] font-semibold tracking-[0.14em] text-fg-inverse-muted uppercase">
            {tagline}
          </p>
        )}
      </div>
    </div>
  );
}

export type AppShellProps = {
  brand: ReactNode;
  nav: ReactNode;
  sidebarFooter?: ReactNode;
  topbar?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** Sidebar + topbar + content frame used by dashboard layouts. */
export function AppShell({ brand, nav, sidebarFooter, topbar, children, className }: AppShellProps) {
  return (
    <div className={cn("flex h-dvh overflow-hidden bg-bg", className)}>
      <aside
        className="hidden w-64 shrink-0 flex-col gap-8 overflow-y-auto bg-surface-inverse px-4 py-6 lg:flex lg:h-dvh"
      >
        <div className="px-2">{brand}</div>
        <div className="min-h-0 flex-1">{nav}</div>
        {sidebarFooter && <div className="border-t border-surface-inverse-muted pt-4">{sidebarFooter}</div>}
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {topbar && (
          <div className="flex h-16 shrink-0 items-center gap-4 border-b border-border bg-surface px-4 md:px-6">
            {topbar}
          </div>
        )}
        <main className="min-h-0 flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
