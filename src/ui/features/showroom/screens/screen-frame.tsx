import type { ReactNode } from "react";
import { Boxes } from "lucide-react";
import { AppShell, BrandMark } from "@/ui/components/app-shell";
import { SidebarNav, type NavGroup } from "@/ui/components/sidebar-nav";
import { AppShellTopbar } from "@/ui/features/shell/app-shell-topbar";
import { appNavGroupDefs, appNavIds, type AppNavId } from "@/ui/features/shell/nav-config";
import { ShellSidebarFooter } from "@/ui/features/shell/shell-sidebar-footer";

export type DemoNavId = AppNavId;
export const demoNavIds = appNavIds;

export const demoNav = appNavGroupDefs.flatMap((group) => group.items);

export const screenAnchor = (id: string) => `tela-${id}`;

function navGroups(active: DemoNavId): NavGroup[] {
  return appNavGroupDefs.map((group) => ({
    ...group,
    items: group.items.map((item) => ({
      ...item,
      href: `#${screenAnchor(item.id)}`,
      active: item.id === active,
    })),
  }));
}

export type ScreenFrameProps = {
  /** Anchor id of this frame (screens can share a nav item, e.g. order list and detail). */
  id: string;
  title: string;
  description: string;
  active: DemoNavId;
  children: ReactNode;
};

export type ScreenFigureProps = { id: string; title: string; description: string; children: ReactNode };

/** Caption + bordered window for one demo screen, whatever its layout. */
export function ScreenFigure({ id, title, description, children }: ScreenFigureProps) {
  return (
    <figure id={screenAnchor(id)} aria-labelledby={`${screenAnchor(id)}-title`} className="scroll-mt-24">
      <figcaption className="mb-3">
        <h3 id={`${screenAnchor(id)}-title`} className="text-base font-bold text-fg">
          {title}
        </h3>
        <p className="text-sm text-fg-muted">{description}</p>
      </figcaption>
      <div className="overflow-hidden rounded-xl border border-border shadow-overlay">{children}</div>
    </figure>
  );
}

/** One demo screen inside the app chrome (sidebar, topbar). */
export function ScreenFrame({ id, title, description, active, children }: ScreenFrameProps) {
  return (
    <ScreenFigure id={id} title={title} description={description}>
      <AppShell
        brand={<BrandMark name="Mão Fort" tagline="MES · Produção" icon={<Boxes />} />}
        nav={<SidebarNav label={`Navegação — ${title}`} groups={navGroups(active)} />}
        sidebarFooter={<ShellSidebarFooter href={`#${screenAnchor("login")}`} />}
        topbar={<AppShellTopbar />}
      >
        <div className="@container">{children}</div>
      </AppShell>
    </ScreenFigure>
  );
}
