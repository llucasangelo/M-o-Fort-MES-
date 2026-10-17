/** Laravel-style list envelope from eGestor. */
export type EgestorPage<T> = {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  next_page_url: string | null;
  prev_page_url: string | null;
  from: number;
  to: number;
  data: T[];
};

export type EgestorContactKind = "cliente" | "fornecedor" | "transportadora";

export type EgestorSaleSituation = 10 | 50;

export type ListContatosParams = {
  page?: number;
  filtro?: string;
  endereco?: string;
  telefone?: string;
  email?: string;
  clienteFinal?: 1 | 2;
  fields?: string;
  orderBy?: string;
};

export type ListProdutosParams = {
  page?: number;
  filtro?: string;
  codCategoria?: number;
  controlarEstoque?: 0 | 1;
  tipoUso?: 0 | 1 | 2 | 3 | 4;
  updatedAfter?: string;
  updatedBefore?: string;
  fields?: string;
  orderBy?: string;
};

export type ListVendasParams = {
  page?: number;
  filtro?: string;
  dtTipo?: "dtVenda" | "dtCad" | "dtEntrega";
  dtIni?: string;
  dtFim?: string;
  tipo?: EgestorSaleSituation;
  listarCanceladas?: 1 | 2;
  fields?: string;
  orderBy?: string;
};

export type ListCategoriasParams = {
  page?: number;
  filtro?: string;
  fields?: string;
  orderBy?: string;
};

export type ListFormasPagamentoParams = {
  page?: number;
  filtro?: string;
  fields?: string;
  orderBy?: string;
};

/** Opaque API record — mapped in app layer; adapter validates list envelopes only. */
export type EgestorRecord = Record<string, unknown>;

export type EgestorCreateResult = {
  codigo: number | string;
  nome?: string;
  descricao?: string;
  dtVenda?: string;
  valorTotal?: number;
  codVendedor?: number;
};

export type EgestorWebhookModule =
  | "produtos"
  | "contatos"
  | "vendas"
  | "usuarios"
  | "financeiro";

export type EgestorWebhookAction = "created" | "updated" | "deleted";

export type EgestorWebhookPayload = {
  action: EgestorWebhookAction;
  codigo: string;
  date: string;
  module: EgestorWebhookModule;
  securityToken: string;
};

export type SyncPullResult<T> = {
  items: T[];
  pagesFetched: number;
  total: number;
};
