export type { MesSalesOrderStatus } from "./mes-sales-order-status";
export { mapEgestorHeaderToMesSalesOrderStatus } from "./mes-sales-order-status";
export type { EgestorSaleKind } from "./sale-kind";
export {
  EGESTOR_SALE_KIND_CODE,
  egestorSaleKindLabels,
  egestorSaleKindToSituacao,
  parseEgestorSaleActive,
  parseEgestorSaleKindFromSituacao,
} from "./sale-kind";
export type { EgestorError, EgestorErrorCode } from "./errors";
export type { EgestorPort } from "./port";
export {
  externalRefEgestorCodigo,
  parseEgestorCodigoFromRecord,
  pullAllPages,
} from "./sync";
export type {
  EgestorContactKind,
  EgestorCreateResult,
  EgestorPage,
  EgestorRecord,
  EgestorSaleSituation,
  EgestorWebhookPayload,
  ListCategoriasParams,
  ListContatosParams,
  ListFormasPagamentoParams,
  ListProdutosParams,
  ListVendasParams,
  SyncPullResult,
} from "./types";
export {
  egestorWebhookAllModulesEnabled,
  type EgestorWebhookModuleToggles,
  type EgestorWebhookRegistration,
} from "./webhook-config";
export {
  buildWebhookJobId,
  createWebhookJob,
  type EgestorWebhookJob,
  type EgestorWebhookJobStatus,
} from "./webhook-job";
export {
  processEgestorWebhook,
  type WebhookProcessOutcome,
  type WebhookProcessorPort,
} from "./process-webhook";
export {
  parseEgestorWebhook,
  webhookInputFromJson,
  type WebhookInput,
} from "./webhook";
