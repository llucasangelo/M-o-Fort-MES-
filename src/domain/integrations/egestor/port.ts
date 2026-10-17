import type { Result } from "@/domain/result";
import type { EgestorError } from "./errors";
import type { EgestorWebhookRegistration } from "./webhook-config";
import type {
  EgestorCreateResult,
  EgestorPage,
  EgestorRecord,
  ListCategoriasParams,
  ListContatosParams,
  ListFormasPagamentoParams,
  ListProdutosParams,
  ListVendasParams,
  SyncPullResult,
} from "./types";

export type EgestorPort = {
  getEmpresa(): Promise<Result<EgestorRecord, EgestorError>>;

  listContatos(
    params?: ListContatosParams,
  ): Promise<Result<EgestorPage<EgestorRecord>, EgestorError>>;
  getContato(codigo: number): Promise<Result<EgestorRecord, EgestorError>>;
  createContato(
    body: EgestorRecord,
  ): Promise<Result<EgestorCreateResult, EgestorError>>;
  updateContato(
    codigo: number,
    body: EgestorRecord,
  ): Promise<Result<EgestorRecord, EgestorError>>;
  deleteContato(codigo: number): Promise<Result<void, EgestorError>>;
  pullContatos(
    params?: Omit<ListContatosParams, "page">,
  ): Promise<Result<SyncPullResult<EgestorRecord>, EgestorError>>;

  listProdutos(
    params?: ListProdutosParams,
  ): Promise<Result<EgestorPage<EgestorRecord>, EgestorError>>;
  getProduto(codigo: number): Promise<Result<EgestorRecord, EgestorError>>;
  createProduto(
    body: EgestorRecord,
  ): Promise<Result<EgestorCreateResult, EgestorError>>;
  updateProduto(
    codigo: number,
    body: EgestorRecord,
  ): Promise<Result<EgestorRecord, EgestorError>>;
  deleteProduto(codigo: number): Promise<Result<void, EgestorError>>;
  pullProdutos(
    params?: Omit<ListProdutosParams, "page">,
  ): Promise<Result<SyncPullResult<EgestorRecord>, EgestorError>>;

  listVendas(
    params?: ListVendasParams,
  ): Promise<Result<EgestorPage<EgestorRecord>, EgestorError>>;
  getVenda(codigo: number): Promise<Result<EgestorRecord, EgestorError>>;
  getVendaContato(codigo: number): Promise<Result<EgestorRecord, EgestorError>>;
  createVenda(
    body: EgestorRecord,
  ): Promise<Result<EgestorCreateResult, EgestorError>>;
  /** API allows only status / OS / custom fields — not line items. */
  updateVenda(
    codigo: number,
    body: EgestorRecord,
  ): Promise<Result<EgestorRecord, EgestorError>>;
  deleteVenda(codigo: number): Promise<Result<void, EgestorError>>;
  pullVendas(
    params?: Omit<ListVendasParams, "page">,
  ): Promise<Result<SyncPullResult<EgestorRecord>, EgestorError>>;

  listCategorias(
    params?: ListCategoriasParams,
  ): Promise<Result<EgestorPage<EgestorRecord>, EgestorError>>;
  getCategoria(codigo: number): Promise<Result<EgestorRecord, EgestorError>>;
  createCategoria(
    body: EgestorRecord,
  ): Promise<Result<EgestorCreateResult, EgestorError>>;
  updateCategoria(
    codigo: number,
    body: EgestorRecord,
  ): Promise<Result<EgestorRecord, EgestorError>>;
  deleteCategoria(codigo: number): Promise<Result<void, EgestorError>>;

  listFormasPagamento(
    params?: ListFormasPagamentoParams,
  ): Promise<Result<EgestorPage<EgestorRecord>, EgestorError>>;

  getWebhookRegistration(): Promise<
    Result<EgestorWebhookRegistration, EgestorError>
  >;
  registerWebhook(
    body: EgestorWebhookRegistration,
  ): Promise<Result<EgestorWebhookRegistration, EgestorError>>;
};
