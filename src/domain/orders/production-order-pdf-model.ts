export type ProductionOrderPdfLine = {
  lineNumber: number;
  quantityLabel: string;
  description: string;
};

export type ProductionOrderPdfModel = {
  orderNumber: string;
  customerName: string;
  orderDateLabel: string;
  deliveryDateLabel: string;
  lines: readonly ProductionOrderPdfLine[];
  stageLabels: readonly string[];
};

export type ProductionOrderPdfLineInput = {
  lineNumber: number;
  quantityLabel: string;
  description: string;
};

export type ProductionOrderPdfBuildInput = {
  orderNumber: string;
  customerName: string;
  orderDateLabel: string;
  deliveryDateLabel: string;
  lines: readonly ProductionOrderPdfLineInput[];
  fallbackProduct: string;
  fallbackQuantityLabel: string;
  stageLabels: readonly string[];
};

export function buildProductionOrderPdfModel(
  input: ProductionOrderPdfBuildInput,
): ProductionOrderPdfModel {
  const lines: ProductionOrderPdfLine[] =
    input.lines.length > 0
      ? input.lines.map((item) => ({
          lineNumber: item.lineNumber,
          quantityLabel: item.quantityLabel,
          description: item.description,
        }))
      : [
          {
            lineNumber: 1,
            quantityLabel: input.fallbackQuantityLabel,
            description: input.fallbackProduct,
          },
        ];

  return {
    orderNumber: input.orderNumber,
    customerName: input.customerName,
    orderDateLabel: input.orderDateLabel,
    deliveryDateLabel: input.deliveryDateLabel,
    lines,
    stageLabels: input.stageLabels,
  };
}
