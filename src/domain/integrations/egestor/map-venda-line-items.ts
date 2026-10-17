export type EgestorVendaLineKind = "produto" | "servico";

export type EgestorVendaLineItem = {
  id: string;
  lineNumber: number;
  kind: EgestorVendaLineKind;
  productCode: string;
  description: string;
  quantity: number | null;
  unitPrice: number | null;
  discount: number | null;
  lineTotal: number | null;
  observation: string | null;
  unit: string | null;
};

const orderObservationKeys = [
  "obs",
  "observacao",
  "observacoes",
  "anotacoes",
  "anotacoesInternas",
  "campoAdicional1",
  "campoAdicional2",
  "campoAdicional3",
  "campoAdicional4",
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function readString(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function readNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number.parseFloat(value.replace(",", "."));
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function readLineArray(payload: Record<string, unknown>, key: string): Record<string, unknown>[] {
  const raw = payload[key];
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.filter(isRecord);
}

function readDescription(line: Record<string, unknown>): string {
  const candidates = [
    line.nomeProduto,
    line.nomeServico,
    line.descricao,
    line.descricaoProduto,
    line.nome,
    line.titulo,
  ];
  for (const candidate of candidates) {
    const text = readString(candidate);
    if (text) {
      return text;
    }
  }
  return "—";
}

function readProductCode(line: Record<string, unknown>, kind: EgestorVendaLineKind): string {
  const codeKey = kind === "servico" ? "codServico" : "codProduto";
  const raw = line[codeKey] ?? line.codigo;
  if (raw === undefined || raw === null) {
    return "—";
  }
  return String(raw);
}

function mapLine(
  line: Record<string, unknown>,
  kind: EgestorVendaLineKind,
  lineNumber: number,
): EgestorVendaLineItem {
  const quantity = readNumber(line.quant ?? line.quantidade);
  const unitPrice = readNumber(line.preco ?? line.precoUnitario ?? line.precoVenda);
  const discount = readNumber(line.vDesc ?? line.desconto);
  const lineTotal =
    readNumber(line.valorTotal ?? line.total) ??
    (quantity != null && unitPrice != null
      ? Math.max(0, quantity * unitPrice - (discount ?? 0))
      : null);

  return {
    id: `${kind}-${lineNumber}`,
    lineNumber,
    kind,
    productCode: readProductCode(line, kind),
    description: readDescription(line),
    quantity,
    unitPrice,
    discount,
    lineTotal,
    observation: readString(line.obs ?? line.observacao),
    unit: readString(line.unidade ?? line.unidadeTributada),
  };
}

/** Product lines only (`produtos[]`). Frete, despesas, serviços etc. live in other payload keys. */
export function mapEgestorVendaProductLineItems(payload: unknown): EgestorVendaLineItem[] {
  if (!isRecord(payload)) {
    return [];
  }

  return readLineArray(payload, "produtos").map((line, index) =>
    mapLine(line, "produto", index + 1),
  );
}

/** @deprecated Prefer {@link mapEgestorVendaProductLineItems} for MES UI. */
export function mapEgestorVendaLineItems(payload: unknown): EgestorVendaLineItem[] {
  if (!isRecord(payload)) {
    return [];
  }

  const produtos = mapEgestorVendaProductLineItems(payload);
  const servicos = readLineArray(payload, "servicos").map((line, index) =>
    mapLine(line, "servico", produtos.length + index + 1),
  );

  return [...produtos, ...servicos];
}

export function extractEgestorVendaOrderObservations(payload: unknown): string[] {
  if (!isRecord(payload)) {
    return [];
  }

  const notes: string[] = [];
  for (const key of orderObservationKeys) {
    const value = readString(payload[key]);
    if (value) {
      notes.push(value);
    }
  }
  return notes;
}
