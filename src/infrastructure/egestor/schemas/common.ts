import { z } from "zod";

export const egestorApiErrorSchema = z.object({
  errCode: z.number(),
  errMsg: z.string(),
  errObs: z.string().nullable().optional(),
  errFields: z.unknown().optional(),
  errUrl: z.string().optional(),
});

export const egestorRecordSchema = z.record(z.unknown());

export function egestorPaginatedSchema<T extends z.ZodTypeAny>(itemSchema: T) {
  return z.object({
    total: z.number(),
    per_page: z.number(),
    current_page: z.number(),
    last_page: z.number(),
    next_page_url: z.string().nullable(),
    prev_page_url: z.string().nullable(),
    from: z.number(),
    to: z.number(),
    data: z.array(itemSchema),
  });
}

export const egestorCreateResponseSchema = z
  .object({
    codigo: z.union([z.number(), z.string()]),
    nome: z.string().optional(),
    descricao: z.string().optional(),
    dtVenda: z.string().optional(),
    valorTotal: z.number().optional(),
    codVendedor: z.number().optional(),
  })
  .passthrough();

export const oauthTokenResponseSchema = z.object({
  access_token: z.string(),
  token_type: z.string(),
  expires_in: z.number(),
  refresh_token: z.string().optional(),
});

export const egestorWebhookRegistrationSchema = z
  .object({
    endpoint: z.string().url(),
    securityToken: z.string().optional(),
    produtos: z.boolean(),
    contatos: z.boolean(),
    vendas: z.boolean(),
    usuarios: z.boolean(),
    financeiro: z.boolean(),
    enviarComoJson: z.boolean().optional(),
  })
  .passthrough();
