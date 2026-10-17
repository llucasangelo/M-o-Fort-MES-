import type { ReactNode } from "react";
import { ClipboardList, Factory, LayoutDashboard, Package, Settings2 } from "lucide-react";

/** Same ids as the showroom demo screens (`screen-frame`). */
export const appNavIds = ["painel", "pedidos", "producao", "produtos", "configuracoes"] as const;
export type AppNavId = (typeof appNavIds)[number];

export const appNavHref: Record<AppNavId, string> = {
  painel: "/",
  pedidos: "/orders",
  producao: "/production",
  produtos: "/products",
  configuracoes: "/admin/settings",
};

export type AppNavItemDef = {
  id: AppNavId;
  label: string;
  icon?: ReactNode;
  description?: string;
  badge?: number;
};

export type AppNavGroupDef = {
  id: string;
  label?: string;
  variant?: "list" | "flow";
  items: readonly AppNavItemDef[];
};

/**
 * Sidebar structure mirrored from the showroom demo (`demoNavGroups` in screen-frame).
 * Routes come from `appNavHref`; the showroom uses hash links instead.
 */
export const appNavGroupDefs: readonly AppNavGroupDef[] = [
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

export const appNavItems: readonly AppNavItemDef[] = appNavGroupDefs.flatMap((group) => group.items);
