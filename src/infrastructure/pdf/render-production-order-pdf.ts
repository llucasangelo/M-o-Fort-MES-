import path from "node:path";
import PDFDocument from "pdfkit";
import type { ProductionOrderPdfModel } from "@/domain/orders/production-order-pdf-model";
import {
  fitNotesBox,
  formatItemCount,
  formatStageIndex,
  paginateTableRows,
  type TablePage,
} from "./production-order-pdf-layout";

type PdfDoc = InstanceType<typeof PDFDocument>;

const FONT_DIR = path.join(process.cwd(), "src/infrastructure/pdf/fonts");

/** Same family as the web app (Montserrat), registered per weight. */
const FONTS = {
  Medium: "Montserrat-Medium.ttf",
  SemiBold: "Montserrat-SemiBold.ttf",
  Bold: "Montserrat-Bold.ttf",
  ExtraBold: "Montserrat-ExtraBold.ttf",
} as const;

type FontName = keyof typeof FONTS;

/** Mirrors the light theme in src/ui/theme/tokens.css. */
const COLORS = {
  surface: "#ffffff",
  surfaceMuted: "#eef1f6",
  surfaceSunken: "#e4e9f1",
  rowAlt: "#f8f9fc",
  inverse: "#13234d",
  border: "#d9dfea",
  borderStrong: "#b8c2d6",
  fg: "#0b1530",
  fgMuted: "#5b6478",
  fgSubtle: "#7d879b",
  fgInverse: "#ffffff",
  fgInverseMuted: "#a3b0c9",
  primary: "#ff6b00",
  brandSoft: "#eef3ff",
  brandSoftFg: "#1d4ed8",
  accentSoft: "#fff1e6",
  accentBorder: "#ffd3b3",
  accentSoftFg: "#b54200",
  successSoft: "#ecfdf3",
  successSoftFg: "#15803d",
  neutralSoft: "#eef1f6",
  neutralSoftFg: "#475569",
} as const;

/** A4 landscape, in points. */
const PAGE = { width: 842, height: 595, margin: 32 } as const;
const CONTENT_WIDTH = PAGE.width - PAGE.margin * 2;
const FOOTER_LINE_Y = PAGE.height - PAGE.margin + 4;
const CONTENT_BOTTOM = FOOTER_LINE_Y - 10;

const HEADER_HEIGHT = 64;
const COMPACT_HEADER_HEIGHT = 36;
const SECTION_BAR_HEIGHT = 16;

const TABLE = {
  headerHeight: 40,
  radius: 8,
  indexWidth: 26,
  qtyWidth: 50,
  stageWidth: 50,
  minRowHeight: 30,
  rowPaddingY: 9,
  descriptionFontSize: 8.5,
  descriptionLineGap: 1.5,
  descriptionMaxLines: 3,
  checkboxSize: 13,
} as const;

const SIGN_OFF = { gap: 12 } as const;

const NOTES_BOX = {
  firstLineOffset: 32,
  lineSpacing: 18,
  bottomPadding: 12,
  minLines: 4,
  maxLines: 8,
} as const;

export type RenderProductionOrderPdfOptions = {
  /** Timestamp printed in the footer; defaults to now. */
  generatedAt?: Date;
};

type TableColumns = {
  index: number;
  qty: number;
  product: number;
  productWidth: number;
  stages: readonly number[];
};

function collectPdfBuffer(doc: PdfDoc): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    doc.end();
  });
}

function setFont(
  doc: PdfDoc,
  font: FontName,
  size: number,
  color: string,
): PdfDoc {
  return doc.font(font).fontSize(size).fillColor(color);
}

/** Height of `text` wrapped at `width`, capped at `maxLines`. */
function clampedTextHeight(
  doc: PdfDoc,
  text: string,
  width: number,
  lineGap: number,
  maxLines: number,
): number {
  const lineHeight = doc.currentLineHeight(true) + lineGap;
  const fullHeight = doc.heightOfString(text, { width, lineGap });
  return Math.min(fullHeight, lineHeight * maxLines);
}

/** Text clipped to `height` with a trailing ellipsis when it overflows. */
function clampedText(
  doc: PdfDoc,
  text: string,
  x: number,
  y: number,
  width: number,
  height: number,
  lineGap = 0,
) {
  doc.text(text, x, y, { width, height: height + 1, lineGap, ellipsis: true });
}

function labelText(
  doc: PdfDoc,
  text: string,
  x: number,
  y: number,
  width: number,
  color: string,
) {
  setFont(doc, "SemiBold", 6.5, color).text(text.toUpperCase(), x, y, {
    width,
    characterSpacing: 0.9,
    lineBreak: false,
  });
}

function drawClipboardIcon(doc: PdfDoc, x: number, y: number) {
  doc.save();
  doc.lineWidth(1.8).lineCap("round").lineJoin("round").strokeColor(COLORS.fg);
  doc.roundedRect(x + 12, y + 10, 16, 21, 2.5).stroke();
  doc
    .roundedRect(x + 15.5, y + 7.5, 9, 5, 1.5)
    .fillColor(COLORS.fg)
    .fill();
  doc
    .moveTo(x + 15.5, y + 21.5)
    .lineTo(x + 18.8, y + 24.8)
    .lineTo(x + 24.5, y + 18)
    .stroke();
  doc.restore();
}

function drawHeader(doc: PdfDoc, model: ProductionOrderPdfModel, y: number) {
  const x = PAGE.margin;
  doc.save();
  doc
    .roundedRect(x, y, CONTENT_WIDTH, HEADER_HEIGHT, 10)
    .fillColor(COLORS.inverse)
    .fill();

  const tileSize = 40;
  const tileX = x + 14;
  const tileY = y + (HEADER_HEIGHT - tileSize) / 2;
  doc
    .roundedRect(tileX, tileY, tileSize, tileSize, 8)
    .fillColor(COLORS.primary)
    .fill();
  drawClipboardIcon(doc, tileX, tileY);

  const titleX = tileX + tileSize + 14;
  setFont(doc, "ExtraBold", 16, COLORS.fgInverse).text(
    "ORDEM DE PRODUÇÃO",
    titleX,
    y + 16,
    {
      characterSpacing: 0.3,
      lineBreak: false,
    },
  );
  setFont(doc, "Medium", 8.5, COLORS.fgInverseMuted).text(
    "Checklist de etapas de fabricação",
    titleX,
    y + 38,
    { lineBreak: false },
  );

  const rightEdge = x + CONTENT_WIDTH - 18;
  const prefix = "Nº ";
  setFont(doc, "ExtraBold", 20, COLORS.fgInverse);
  const numberWidth = doc.widthOfString(model.orderNumber);
  const prefixWidth = doc.widthOfString(prefix);
  const blockWidth = Math.max(numberWidth + prefixWidth, 60);
  const blockX = rightEdge - blockWidth;

  doc
    .moveTo(blockX - 16, y + 14)
    .lineTo(blockX - 16, y + HEADER_HEIGHT - 14)
    .lineWidth(1)
    .strokeColor(COLORS.fgInverseMuted)
    .strokeOpacity(0.35)
    .stroke()
    .strokeOpacity(1);

  labelText(doc, "Pedido", blockX, y + 15, blockWidth, COLORS.fgInverseMuted);
  setFont(doc, "ExtraBold", 20, COLORS.primary).text(
    prefix,
    rightEdge - numberWidth - prefixWidth,
    y + 26,
    {
      lineBreak: false,
    },
  );
  setFont(doc, "ExtraBold", 20, COLORS.fgInverse).text(
    model.orderNumber,
    rightEdge - numberWidth,
    y + 26,
    {
      lineBreak: false,
    },
  );
  doc.restore();
  return y + HEADER_HEIGHT;
}

function drawCompactHeader(
  doc: PdfDoc,
  model: ProductionOrderPdfModel,
  y: number,
) {
  const x = PAGE.margin;
  doc.save();
  doc
    .roundedRect(x, y, CONTENT_WIDTH, COMPACT_HEADER_HEIGHT, 8)
    .fillColor(COLORS.inverse)
    .fill();
  doc
    .roundedRect(x + 12, y + 11, 14, 14, 3)
    .fillColor(COLORS.primary)
    .fill();
  setFont(doc, "ExtraBold", 10, COLORS.fgInverse).text(
    "ORDEM DE PRODUÇÃO",
    x + 34,
    y + 13,
    {
      characterSpacing: 0.3,
      lineBreak: false,
    },
  );
  setFont(doc, "SemiBold", 9, COLORS.fgInverseMuted).text(
    `Pedido Nº ${model.orderNumber} · continuação`,
    x + 16,
    y + 13.5,
    { width: CONTENT_WIDTH - 32, align: "right", lineBreak: false },
  );
  doc.restore();
  return y + COMPACT_HEADER_HEIGHT;
}

type InfoCard = {
  label: string;
  value: string;
  tone: "default" | "accent";
  flex: number;
};

function drawInfoCards(doc: PdfDoc, model: ProductionOrderPdfModel, y: number) {
  const cards: InfoCard[] = [
    { label: "Cliente", value: model.customerName, tone: "default", flex: 2 },
    {
      label: "Data do pedido",
      value: model.orderDateLabel,
      tone: "default",
      flex: 1,
    },
    {
      label: "Data de entrega",
      value: model.deliveryDateLabel,
      tone: "accent",
      flex: 1,
    },
  ];
  const gap = 12;
  const padding = 14;
  const totalFlex = cards.reduce((sum, card) => sum + card.flex, 0);
  const unitWidth = (CONTENT_WIDTH - gap * (cards.length - 1)) / totalFlex;

  setFont(doc, "Bold", 11.5, COLORS.fg);
  const valueHeights = cards.map((card) =>
    clampedTextHeight(
      doc,
      card.value,
      unitWidth * card.flex - padding * 2,
      0,
      2,
    ),
  );
  const height = padding + 9 + 6 + Math.max(...valueHeights) + padding - 2;

  let x = PAGE.margin;
  cards.forEach((card, index) => {
    const width = unitWidth * card.flex;
    const accent = card.tone === "accent";
    doc.save();
    doc
      .roundedRect(x, y, width, height, 8)
      .lineWidth(1)
      .fillAndStroke(
        accent ? COLORS.accentSoft : COLORS.surface,
        accent ? COLORS.accentBorder : COLORS.border,
      );
    if (accent) {
      doc
        .roundedRect(x, y + 10, 3, height - 20, 1.5)
        .fillColor(COLORS.primary)
        .fill();
    }
    labelText(
      doc,
      card.label,
      x + padding,
      y + padding,
      width - padding * 2,
      accent ? COLORS.accentSoftFg : COLORS.fgMuted,
    );
    setFont(doc, "Bold", 11.5, COLORS.fg);
    clampedText(
      doc,
      card.value,
      x + padding,
      y + padding + 15,
      width - padding * 2,
      valueHeights[index] ?? 0,
    );
    doc.restore();
    x += width + gap;
  });

  return y + height;
}

function drawSectionBar(doc: PdfDoc, lineCount: number, y: number) {
  const x = PAGE.margin;
  doc.save();
  setFont(doc, "Bold", 10.5, COLORS.fg).text("Itens do pedido", x, y + 1.5, {
    lineBreak: false,
  });
  const titleWidth = doc.widthOfString("Itens do pedido");

  const count = formatItemCount(lineCount);
  setFont(doc, "SemiBold", 7.5, COLORS.neutralSoftFg);
  const pillWidth = doc.widthOfString(count) + 14;
  const pillX = x + titleWidth + 10;
  doc
    .roundedRect(pillX, y, pillWidth, SECTION_BAR_HEIGHT, 8)
    .fillColor(COLORS.neutralSoft)
    .fill();
  setFont(doc, "SemiBold", 7.5, COLORS.neutralSoftFg).text(
    count,
    pillX + 7,
    y + 4.5,
    { lineBreak: false },
  );

  const legend = "Marque cada etapa ao concluir";
  setFont(doc, "Medium", 7.5, COLORS.fgMuted);
  const legendWidth = doc.widthOfString(legend);
  const legendX = x + CONTENT_WIDTH - legendWidth;
  doc.text(legend, legendX, y + 4.5, { lineBreak: false });
  doc
    .roundedRect(legendX - 16, y + 3.5, 10, 10, 2.5)
    .lineWidth(1)
    .fillAndStroke(COLORS.surface, COLORS.borderStrong);
  doc.restore();
  return y + SECTION_BAR_HEIGHT;
}

function buildColumns(stageCount: number): TableColumns {
  const index = PAGE.margin;
  const qty = index + TABLE.indexWidth;
  const product = qty + TABLE.qtyWidth;
  const productWidth =
    CONTENT_WIDTH -
    TABLE.indexWidth -
    TABLE.qtyWidth -
    TABLE.stageWidth * stageCount;
  const stages = Array.from(
    { length: stageCount },
    (_, i) => product + productWidth + i * TABLE.stageWidth,
  );
  return { index, qty, product, productWidth, stages };
}

function descriptionWidth(columns: TableColumns): number {
  return columns.productWidth - 20;
}

function measureRowHeights(
  doc: PdfDoc,
  model: ProductionOrderPdfModel,
  columns: TableColumns,
): number[] {
  setFont(doc, "Medium", TABLE.descriptionFontSize, COLORS.fg);
  return model.lines.map((line) => {
    const textHeight = clampedTextHeight(
      doc,
      line.description,
      descriptionWidth(columns),
      TABLE.descriptionLineGap,
      TABLE.descriptionMaxLines,
    );
    return Math.max(
      TABLE.minRowHeight,
      Math.ceil(textHeight + TABLE.rowPaddingY * 2),
    );
  });
}

function drawTableHeader(
  doc: PdfDoc,
  model: ProductionOrderPdfModel,
  columns: TableColumns,
  y: number,
) {
  const height = TABLE.headerHeight;
  doc
    .rect(PAGE.margin, y, CONTENT_WIDTH, height)
    .fillColor(COLORS.surfaceMuted)
    .fill();

  const lastStageX = columns.stages[columns.stages.length - 1];
  if (lastStageX !== undefined) {
    doc
      .rect(lastStageX, y, TABLE.stageWidth, height)
      .fillColor(COLORS.successSoft)
      .fill();
  }

  const labelY = y + height / 2 - 3;
  setFont(doc, "SemiBold", 6.5, COLORS.fgMuted);
  doc.text("#", columns.index, labelY, {
    width: TABLE.indexWidth,
    align: "center",
    lineBreak: false,
  });
  doc.text("QTD.", columns.qty, labelY, {
    width: TABLE.qtyWidth,
    align: "center",
    characterSpacing: 0.9,
    lineBreak: false,
  });
  doc.text("PRODUTO / DESCRIÇÃO", columns.product + 10, labelY, {
    width: columns.productWidth - 20,
    characterSpacing: 0.9,
    lineBreak: false,
  });

  model.stageLabels.forEach((label, index) => {
    const x = columns.stages[index];
    if (x === undefined) {
      return;
    }
    const isLast = index === model.stageLabels.length - 1;
    setFont(
      doc,
      "Bold",
      6.5,
      isLast ? COLORS.successSoftFg : COLORS.accentSoftFg,
    ).text(formatStageIndex(index), x, y + 8, {
      width: TABLE.stageWidth,
      align: "center",
      characterSpacing: 0.6,
      lineBreak: false,
    });
    setFont(doc, "SemiBold", 7, isLast ? COLORS.successSoftFg : COLORS.fg);
    doc.text(label, x + 3, y + 18, {
      width: TABLE.stageWidth - 6,
      height: doc.currentLineHeight(true) * 2 + 1,
      align: "center",
      ellipsis: true,
    });
  });

  doc
    .moveTo(PAGE.margin, y + height)
    .lineTo(PAGE.margin + CONTENT_WIDTH, y + height)
    .lineWidth(1)
    .strokeColor(COLORS.border)
    .stroke();
}

function drawQuantityPill(
  doc: PdfDoc,
  label: string,
  columns: TableColumns,
  rowY: number,
  rowHeight: number,
) {
  setFont(doc, "Bold", 9.5, COLORS.brandSoftFg);
  const width = Math.min(
    TABLE.qtyWidth - 8,
    Math.max(28, doc.widthOfString(label) + 14),
  );
  const height = 18;
  const x = columns.qty + (TABLE.qtyWidth - width) / 2;
  const y = rowY + (rowHeight - height) / 2;
  doc.roundedRect(x, y, width, height, 9).fillColor(COLORS.brandSoft).fill();
  doc.fillColor(COLORS.brandSoftFg).text(label, x + 3, y + 4, {
    width: width - 6,
    height: doc.currentLineHeight(true) + 1,
    align: "center",
    ellipsis: true,
  });
}

function drawTableSegment(
  doc: PdfDoc,
  model: ProductionOrderPdfModel,
  columns: TableColumns,
  rowHeights: readonly number[],
  page: TablePage,
  top: number,
): number {
  const totalHeight = TABLE.headerHeight + page.usedHeight;
  const left = PAGE.margin;

  doc.save();
  doc.roundedRect(left, top, CONTENT_WIDTH, totalHeight, TABLE.radius).clip();
  doc
    .rect(left, top, CONTENT_WIDTH, totalHeight)
    .fillColor(COLORS.surface)
    .fill();
  drawTableHeader(doc, model, columns, top);

  let y = top + TABLE.headerHeight;
  for (let offset = 0; offset < page.rowCount; offset += 1) {
    const rowIndex = page.firstRow + offset;
    const line = model.lines[rowIndex];
    const rowHeight = rowHeights[rowIndex];
    if (!line || rowHeight === undefined) {
      continue;
    }

    if (rowIndex % 2 === 1) {
      doc
        .rect(left, y, CONTENT_WIDTH, rowHeight)
        .fillColor(COLORS.rowAlt)
        .fill();
    }
    if (offset > 0) {
      doc
        .moveTo(left, y)
        .lineTo(left + CONTENT_WIDTH, y)
        .lineWidth(0.75)
        .strokeColor(COLORS.surfaceSunken)
        .stroke();
    }

    setFont(doc, "SemiBold", 8, COLORS.fgSubtle).text(
      String(line.lineNumber),
      columns.index,
      y + rowHeight / 2 - 4,
      {
        width: TABLE.indexWidth,
        align: "center",
        lineBreak: false,
      },
    );

    drawQuantityPill(doc, line.quantityLabel, columns, y, rowHeight);

    setFont(doc, "Medium", TABLE.descriptionFontSize, COLORS.fg);
    const textHeight = clampedTextHeight(
      doc,
      line.description,
      descriptionWidth(columns),
      TABLE.descriptionLineGap,
      TABLE.descriptionMaxLines,
    );
    clampedText(
      doc,
      line.description,
      columns.product + 10,
      y + (rowHeight - textHeight) / 2 + 0.5,
      descriptionWidth(columns),
      textHeight,
      TABLE.descriptionLineGap,
    );

    columns.stages.forEach((stageX) => {
      const size = TABLE.checkboxSize;
      doc
        .roundedRect(
          stageX + (TABLE.stageWidth - size) / 2,
          y + (rowHeight - size) / 2,
          size,
          size,
          3,
        )
        .lineWidth(1)
        .fillAndStroke(COLORS.surface, COLORS.borderStrong);
    });

    y += rowHeight;
  }

  columns.stages.forEach((stageX) => {
    doc
      .moveTo(stageX, top)
      .lineTo(stageX, top + totalHeight)
      .lineWidth(0.75)
      .strokeColor(COLORS.border)
      .stroke();
  });
  doc.restore();

  doc.save();
  doc
    .roundedRect(left, top, CONTENT_WIDTH, totalHeight, TABLE.radius)
    .lineWidth(1)
    .strokeColor(COLORS.border)
    .stroke();
  doc.restore();

  return top + totalHeight;
}

function drawSignOff(
  doc: PdfDoc,
  y: number,
  height: number,
  lineCount: number,
) {
  const x = PAGE.margin;
  const notesWidth = Math.round(CONTENT_WIDTH * 0.5);
  doc.save();

  doc
    .roundedRect(x, y, notesWidth, height, 8)
    .lineWidth(1)
    .fillAndStroke(COLORS.surface, COLORS.border);
  labelText(
    doc,
    "Observações",
    x + 14,
    y + 12,
    notesWidth - 28,
    COLORS.fgMuted,
  );
  Array.from(
    { length: lineCount },
    (_, index) => NOTES_BOX.firstLineOffset + index * NOTES_BOX.lineSpacing,
  ).forEach((offset) => {
    doc
      .moveTo(x + 14, y + offset)
      .lineTo(x + notesWidth - 14, y + offset)
      .lineWidth(0.75)
      .strokeColor(COLORS.surfaceSunken)
      .stroke();
  });

  const fields = ["Responsável pela produção", "Conferido / liberado por"];
  const gap = 20;
  const fieldsX = x + notesWidth + 24;
  const fieldWidth =
    (x + CONTENT_WIDTH - fieldsX - gap * (fields.length - 1)) / fields.length;
  fields.forEach((field, index) => {
    const fx = fieldsX + index * (fieldWidth + gap);
    labelText(doc, field, fx, y + 12, fieldWidth, COLORS.fgMuted);
    const signatureY = y + height - 40;
    doc
      .moveTo(fx, signatureY)
      .lineTo(fx + fieldWidth, signatureY)
      .lineWidth(1)
      .strokeColor(COLORS.borderStrong)
      .stroke();
    setFont(doc, "Medium", 7, COLORS.fgSubtle).text(
      "Nome / assinatura",
      fx,
      signatureY + 4,
      { lineBreak: false },
    );
    setFont(doc, "Medium", 8, COLORS.fgMuted).text(
      "Data:  ____ / ____ / ________",
      fx,
      y + height - 10,
      {
        lineBreak: false,
      },
    );
  });

  doc.restore();
}

function drawFooters(
  doc: PdfDoc,
  model: ProductionOrderPdfModel,
  generatedAt: Date,
) {
  const range = doc.bufferedPageRange();
  const generatedLabel = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(generatedAt);

  for (let index = range.start; index < range.start + range.count; index += 1) {
    doc.switchToPage(index);
    doc.save();
    doc
      .moveTo(PAGE.margin, FOOTER_LINE_Y)
      .lineTo(PAGE.margin + CONTENT_WIDTH, FOOTER_LINE_Y)
      .lineWidth(0.75)
      .strokeColor(COLORS.border)
      .stroke();

    const right = `Gerado em ${generatedLabel}  ·  Página ${index - range.start + 1} de ${range.count}`;
    setFont(doc, "Medium", 7, COLORS.fgSubtle);
    const rightWidth = doc.widthOfString(right);
    doc.text(
      right,
      PAGE.margin + CONTENT_WIDTH - rightWidth,
      FOOTER_LINE_Y + 7,
      { lineBreak: false },
    );

    setFont(doc, "SemiBold", 7, COLORS.fgMuted);
    clampedText(
      doc,
      `Pedido Nº ${model.orderNumber}  ·  ${model.customerName}`,
      PAGE.margin,
      FOOTER_LINE_Y + 7,
      CONTENT_WIDTH - rightWidth - 24,
      doc.currentLineHeight(true),
    );
    doc.restore();
  }
}

function addContinuationPage(
  doc: PdfDoc,
  model: ProductionOrderPdfModel,
): number {
  doc.addPage({ size: [PAGE.width, PAGE.height], margin: 0 });
  return drawCompactHeader(doc, model, PAGE.margin) + 12;
}

export async function renderProductionOrderPdf(
  model: ProductionOrderPdfModel,
  options: RenderProductionOrderPdfOptions = {},
): Promise<Buffer> {
  const doc = new PDFDocument({
    size: [PAGE.width, PAGE.height],
    margin: 0,
    bufferPages: true,
    info: { Title: `Ordem de produção — Pedido ${model.orderNumber}` },
  });

  (Object.keys(FONTS) as FontName[]).forEach((name) => {
    doc.registerFont(name, path.join(FONT_DIR, FONTS[name]));
  });

  let y = drawHeader(doc, model, PAGE.margin) + 12;
  y = drawInfoCards(doc, model, y) + 18;
  y = drawSectionBar(doc, model.lines.length, y) + 10;

  const columns = buildColumns(model.stageLabels.length);
  const rowHeights = measureRowHeights(doc, model, columns);
  const continuationTop = PAGE.margin + COMPACT_HEADER_HEIGHT + 12;
  const pages = paginateTableRows(rowHeights, {
    first: CONTENT_BOTTOM - y - TABLE.headerHeight,
    rest: CONTENT_BOTTOM - continuationTop - TABLE.headerHeight,
  });

  pages.forEach((page, index) => {
    if (index > 0) {
      y = addContinuationPage(doc, model);
    }
    y = drawTableSegment(doc, model, columns, rowHeights, page, y);
  });

  y += SIGN_OFF.gap;
  let notes = fitNotesBox(CONTENT_BOTTOM - y, NOTES_BOX);
  if (!notes) {
    y = addContinuationPage(doc, model);
    notes = fitNotesBox(CONTENT_BOTTOM - y, NOTES_BOX);
  }
  if (notes) {
    drawSignOff(doc, y, notes.height, notes.lineCount);
  }

  drawFooters(doc, model, options.generatedAt ?? new Date());

  return collectPdfBuffer(doc);
}
