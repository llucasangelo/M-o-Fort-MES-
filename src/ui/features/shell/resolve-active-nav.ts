import type { NavGroup, NavItem } from "@/ui/components/sidebar-nav";
import { appNavHref, type AppNavGroupDef, type AppNavId, type AppNavItemDef } from "./nav-config";

/** Whether `pathname` should highlight the nav item (supports nested routes). */
export function isAppNavItemActive(pathname: string, id: AppNavId): boolean {
  const normalized = pathname.endsWith("/") && pathname.length > 1 ? pathname.slice(0, -1) : pathname;
  const href = appNavHref[id];

  if (id === "painel") {
    return normalized === "/";
  }

  if (id === "producao") {
    return normalized === href || normalized.startsWith(`${href}/`);
  }

  if (normalized === href) {
    return true;
  }

  if (href !== "/" && normalized.startsWith(`${href}/`)) {
    return true;
  }

  return false;
}

export function resolveAppNavGroups(pathname: string, defs: readonly AppNavGroupDef[]): NavGroup[] {
  return defs.map((group) => ({
    ...group,
    items: group.items.map((item) => toNavItem(pathname, item)),
  }));
}

function toNavItem(pathname: string, item: AppNavItemDef): NavItem {
  return {
    ...item,
    href: appNavHref[item.id],
    active: isAppNavItemActive(pathname, item.id),
  };
}
