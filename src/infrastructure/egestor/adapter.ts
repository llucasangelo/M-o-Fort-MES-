import { err, ok, type Result } from "@/domain/result";
import type { EgestorPort } from "@/domain/integrations/egestor/port";
import type { EgestorError } from "@/domain/integrations/egestor/errors";
import { pullAllPages } from "@/domain/integrations/egestor/sync";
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
} from "@/domain/integrations/egestor/types";
import type { EgestorWebhookRegistration } from "@/domain/integrations/egestor/webhook-config";
import type { EgestorHttpClient } from "./http-client";
import {
  egestorCreateResponseSchema,
  egestorPaginatedSchema,
  egestorRecordSchema,
  egestorWebhookRegistrationSchema,
} from "./schemas/common";

const paginatedRecordSchema = egestorPaginatedSchema(egestorRecordSchema);

function parseRecord(json: unknown): Result<EgestorRecord, EgestorError> {
  const parsed = egestorRecordSchema.safeParse(json);
  if (!parsed.success) {
    return err({
      code: "invalid_response",
      message: "Resposta eGestor inválida.",
    });
  }
  return ok(parsed.data);
}

function parsePage(json: unknown): Result<EgestorPage<EgestorRecord>, EgestorError> {
  const parsed = paginatedRecordSchema.safeParse(json);
  if (!parsed.success) {
    return err({
      code: "invalid_response",
      message: "Listagem eGestor inválida.",
    });
  }
  return ok(parsed.data);
}

function parseCreate(json: unknown): Result<EgestorCreateResult, EgestorError> {
  const parsed = egestorCreateResponseSchema.safeParse(json);
  if (!parsed.success) {
    return err({
      code: "invalid_response",
      message: "Resposta de criação eGestor inválida.",
    });
  }
  return ok(parsed.data);
}

export class EgestorHttpAdapter implements EgestorPort {
  constructor(private readonly http: EgestorHttpClient) {}

  getEmpresa(): Promise<Result<EgestorRecord, EgestorError>> {
    return this.http.requestJson(
      { method: "GET", path: "/v1/empresa" },
      parseRecord,
    );
  }

  listContatos(
    params: ListContatosParams = {},
  ): Promise<Result<EgestorPage<EgestorRecord>, EgestorError>> {
    return this.http.requestJson(
      { method: "GET", path: "/v1/contatos", query: params },
      parsePage,
    );
  }

  getContato(codigo: number): Promise<Result<EgestorRecord, EgestorError>> {
    return this.http.requestJson(
      { method: "GET", path: `/v1/contatos/${codigo}` },
      parseRecord,
    );
  }

  createContato(
    body: EgestorRecord,
  ): Promise<Result<EgestorCreateResult, EgestorError>> {
    return this.http.requestJson(
      { method: "POST", path: "/v1/contatos", body },
      parseCreate,
    );
  }

  updateContato(
    codigo: number,
    body: EgestorRecord,
  ): Promise<Result<EgestorRecord, EgestorError>> {
    return this.http.requestJson(
      { method: "PUT", path: `/v1/contatos/${codigo}`, body },
      parseRecord,
    );
  }

  deleteContato(codigo: number): Promise<Result<void, EgestorError>> {
    return this.http.requestVoid({
      method: "DELETE",
      path: `/v1/contatos/${codigo}`,
    });
  }

  pullContatos(
    params: Omit<ListContatosParams, "page"> = {},
  ): Promise<Result<SyncPullResult<EgestorRecord>, EgestorError>> {
    return pullAllPages(
      (p) => this.listContatos(p),
      params,
    );
  }

  listProdutos(
    params: ListProdutosParams = {},
  ): Promise<Result<EgestorPage<EgestorRecord>, EgestorError>> {
    return this.http.requestJson(
      { method: "GET", path: "/v1/produtos", query: params },
      parsePage,
    );
  }

  getProduto(codigo: number): Promise<Result<EgestorRecord, EgestorError>> {
    return this.http.requestJson(
      { method: "GET", path: `/v1/produtos/${codigo}` },
      parseRecord,
    );
  }

  createProduto(
    body: EgestorRecord,
  ): Promise<Result<EgestorCreateResult, EgestorError>> {
    return this.http.requestJson(
      { method: "POST", path: "/v1/produtos", body },
      parseCreate,
    );
  }

  updateProduto(
    codigo: number,
    body: EgestorRecord,
  ): Promise<Result<EgestorRecord, EgestorError>> {
    return this.http.requestJson(
      { method: "PUT", path: `/v1/produtos/${codigo}`, body },
      parseRecord,
    );
  }

  deleteProduto(codigo: number): Promise<Result<void, EgestorError>> {
    return this.http.requestVoid({
      method: "DELETE",
      path: `/v1/produtos/${codigo}`,
    });
  }

  pullProdutos(
    params: Omit<ListProdutosParams, "page"> = {},
  ): Promise<Result<SyncPullResult<EgestorRecord>, EgestorError>> {
    return pullAllPages((p) => this.listProdutos(p), params);
  }

  listVendas(
    params: ListVendasParams = {},
  ): Promise<Result<EgestorPage<EgestorRecord>, EgestorError>> {
    return this.http.requestJson(
      { method: "GET", path: "/v1/vendas", query: params },
      parsePage,
    );
  }

  getVenda(codigo: number): Promise<Result<EgestorRecord, EgestorError>> {
    return this.http.requestJson(
      { method: "GET", path: `/v1/vendas/${codigo}` },
      parseRecord,
    );
  }

  getVendaContato(codigo: number): Promise<Result<EgestorRecord, EgestorError>> {
    return this.http.requestJson(
      { method: "GET", path: `/v1/vendas/${codigo}/contato` },
      parseRecord,
    );
  }

  createVenda(
    body: EgestorRecord,
  ): Promise<Result<EgestorCreateResult, EgestorError>> {
    return this.http.requestJson(
      { method: "POST", path: "/v1/vendas", body },
      parseCreate,
    );
  }

  updateVenda(
    codigo: number,
    body: EgestorRecord,
  ): Promise<Result<EgestorRecord, EgestorError>> {
    return this.http.requestJson(
      { method: "PUT", path: `/v1/vendas/${codigo}`, body },
      parseRecord,
    );
  }

  deleteVenda(codigo: number): Promise<Result<void, EgestorError>> {
    return this.http.requestVoid({
      method: "DELETE",
      path: `/v1/vendas/${codigo}`,
    });
  }

  pullVendas(
    params: Omit<ListVendasParams, "page"> = {},
  ): Promise<Result<SyncPullResult<EgestorRecord>, EgestorError>> {
    return pullAllPages((p) => this.listVendas(p), params);
  }

  listCategorias(
    params: ListCategoriasParams = {},
  ): Promise<Result<EgestorPage<EgestorRecord>, EgestorError>> {
    return this.http.requestJson(
      { method: "GET", path: "/v1/categorias", query: params },
      parsePage,
    );
  }

  getCategoria(codigo: number): Promise<Result<EgestorRecord, EgestorError>> {
    return this.http.requestJson(
      { method: "GET", path: `/v1/categorias/${codigo}` },
      parseRecord,
    );
  }

  createCategoria(
    body: EgestorRecord,
  ): Promise<Result<EgestorCreateResult, EgestorError>> {
    return this.http.requestJson(
      { method: "POST", path: "/v1/categorias", body },
      parseCreate,
    );
  }

  updateCategoria(
    codigo: number,
    body: EgestorRecord,
  ): Promise<Result<EgestorRecord, EgestorError>> {
    return this.http.requestJson(
      { method: "PUT", path: `/v1/categorias/${codigo}`, body },
      parseRecord,
    );
  }

  deleteCategoria(codigo: number): Promise<Result<void, EgestorError>> {
    return this.http.requestVoid({
      method: "DELETE",
      path: `/v1/categorias/${codigo}`,
    });
  }

  listFormasPagamento(
    params: ListFormasPagamentoParams = {},
  ): Promise<Result<EgestorPage<EgestorRecord>, EgestorError>> {
    return this.http.requestJson(
      { method: "GET", path: "/v1/formasPagamento", query: params },
      parsePage,
    );
  }

  getWebhookRegistration(): Promise<
    Result<EgestorWebhookRegistration, EgestorError>
  > {
    return this.http.requestJson(
      { method: "GET", path: "/v1/webhooks" },
      parseWebhookRegistration,
    );
  }

  registerWebhook(
    body: EgestorWebhookRegistration,
  ): Promise<Result<EgestorWebhookRegistration, EgestorError>> {
    return this.http.requestJson(
      { method: "POST", path: "/v1/webhooks", body },
      parseWebhookRegistration,
    );
  }
}

function parseWebhookRegistration(
  json: unknown,
): Result<EgestorWebhookRegistration, EgestorError> {
  const parsed = egestorWebhookRegistrationSchema.safeParse(json);
  if (!parsed.success) {
    return err({
      code: "invalid_response",
      message: "Configuração de webhook eGestor inválida.",
    });
  }
  return ok(parsed.data);
}
