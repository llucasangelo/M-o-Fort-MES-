"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Boxes } from "lucide-react";
import { AppShell, BrandMark } from "@/ui/components/app-shell";
import { SidebarNav, type SidebarNavLinkProps } from "@/ui/components/sidebar-nav";
import { AppShellTopbar } from "./app-shell-topbar";
import { appNavGroupDefs } from "./nav-config";
import { resolveAppNavGroups } from "./resolve-active-nav";
import { ShellSidebarFooter } from "./shell-sidebar-footer";

function NextNavLink({ href, className, children, "aria-current": ariaCurrent }: SidebarNavLinkProps) {
  return (
    <Link href={href} className={className} aria-current={ariaCurrent}>
      {children}
    </Link>
  );
}

export type DashboardShellProps = {
  children: ReactNode;
  /** Organization display name until settings are loaded from the API. */
  organizationName?: string;
};

/** Authenticated app chrome: inverse sidebar, topbar and main content. */
export function DashboardShell({ children, organizationName = "Mão Fort" }: DashboardShellProps) {
  const pathname = usePathname();
  const groups = resolveAppNavGroups(pathname, appNavGroupDefs);

  return (
    <AppShell
      brand={<BrandMark name={organizationName} tagline="MES · Produção" icon={<Boxes aria-hidden />} />}
      nav={<SidebarNav label="Navegação principal" groups={groups} LinkComponent={NextNavLink} />}
      sidebarFooter={<ShellSidebarFooter />}
      topbar={<AppShellTopbar />}
    >
      <div className="@container">{children}</div>
    </AppShell>
  );
}
