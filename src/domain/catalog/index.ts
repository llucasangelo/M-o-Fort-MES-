export { classifyProductName, sortClassificationRules } from "./classify-product-name";
export {
  mapEgestorContatoToLocalCatalog,
  mapEgestorProdutoToLocalCatalog,
  mapEgestorVendaToLocalCatalog,
} from "./map-egestor";
export type {
  CatalogProductKind,
  LocalCatalogCustomer,
  LocalCatalogProduct,
  LocalCatalogSalesOrder,
  NameClassificationRule,
  ProductNameClassificationConfig,
} from "./types";
