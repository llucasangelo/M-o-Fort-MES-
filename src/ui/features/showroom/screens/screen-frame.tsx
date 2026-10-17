import type { ReactNode } from "react";
import {
  Bell,
  Boxes,
  ClipboardList,
  Factory,
  LayoutDashboard,
  LogOut,
  Package,
  Search,
  Settings2,
} from "lucide-react";
import { AppShell, BrandMark } from "@/ui/components/app-shell";
import { SidebarNav, type NavGroup, type NavItem } from "@/ui/components/sidebar-nav";
import { Avatar } from "@/ui/primitives/avatar";
import { IconButton } from "@/ui/primitives/icon-button";
import { Input } from "@/ui/primitives/input";

export const demoNavIds = ["painel", "pedidos", "producao", "produtos", "configuracoes"] as const;
export type DemoNavId = (typeof demoNavIds)[number];

type DemoNavItem = Omit<NavItem, "href" | "active"> & { id: DemoNavId };
type DemoNavGroup = Omit<NavGroup, "items"> & { items: readonly DemoNavItem[] };

/**
 * Navigation of the demo app, grouped by intent: overview, the order flow
 * (each step follows the previous one) and management screens.
 */
export const demoNavGroups: readonly DemoNavGroup[] = [
  {
    id: "inicio",
    items: [{ id: "painel", label: "Painel", icon: <LayoutDashboard /> }],
  },
  {
    id: "fluxo",
    label: "Fluxo do pedido",
    variant: "flow",
    items: [
      { id: "pedidos", label: "Pedidos", description: "Venda e itens", icon: <ClipboardList />, badge: 4 },
      { id: "producao", label: "Produção", description: "Chão de fábrica", icon: <Factory />, badge: 31 },
    ],
  },
  {
    id: "gestao",
    label: "Gestão",
    items: [
      { id: "produtos", label: "Produtos", icon: <Package /> },
      { id: "configuracoes", label: "Configurações", icon: <Settings2 /> },
    ],
  },
];

export const demoNav: readonly DemoNavItem[] = demoNavGroups.flatMap((group) => group.items);

export const screenAnchor = (id: string) => `tela-${id}`;

function navGroups(active: DemoNavId): NavGroup[] {
  return demoNavGroups.map((group) => ({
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
        sidebarFooter={
          <a
            href={`#${screenAnchor("login")}`}
            className="flex items-center gap-3 px-3 py-2 text-sm text-fg-inverse-muted hover:text-fg-inverse"
          >
            <LogOut className="size-5" aria-hidden /> Sair
          </a>
        }
        topbar={
          <>
            <div className="relative w-full max-w-sm">
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle"
              />
              <Input
                aria-label="Buscar pedidos, OPs e produtos"
                placeholder="Buscar pedidos, OPs, produtos…"
                className="rounded-full pl-9"
              />
            </div>
            <div className="ml-auto flex items-center gap-2">
              <IconButton label="Notificações" icon={<Bell className="size-5" />} />
              <Avatar name="Lucas Angelo" size="sm" />
            </div>
          </>
        }
      >
        <div className="@container">{children}</div>
      </AppShell>
    </ScreenFigure>
  );
}
