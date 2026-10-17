import type { EgestorSaleKind } from "@/domain/integrations/egestor/sale-kind";
import type { Tone } from "@/ui/theme/tokens";

export type OrderWorkflowState = "waiting" | "active" | "done" | "blocked";

export type OrderProductFilterKey = "" | "montante" | "longarina";

export type OrderListLayout = "egestor" | "workflow";

export type OrderListItem = {
  id: string;
  number: string;
  customer: string;
  product: string;
  productFilterKey: OrderProductFilterKey;
  quantity: number;
  progress: number;
  state: OrderWorkflowState;
  saleKind: EgestorSaleKind | null;
  statusLabel: string;
  statusTone: Tone;
  due: string;
  source: "catalog" | "demo";
  /** eGestor grid (catalog only). */
  egestorCode: string;
  egestorCodeSortKey: number | null;
  sellerName: string;
  saleDateLabel: string;
  saleDateSortKey: number;
  tipoLabel: string;
  situacaoOsLabel: string;
  situacaoOsTone: Tone;
  totalLabel: string;
  totalSortKey: number;
};

export type OrdersPageViewModel = {
  listSource: "catalog" | "demo";
  listLayout: OrderListLayout;
  listNotice: string | null;
  items: OrderListItem[];
  /** Total rows in DB for catalog source (server count). */
  catalogTotalCount: number;
  /** Base URL for “Ver no eGestor” links (v4 web app). */
  egestorWebAppBaseUrl: string;
};
