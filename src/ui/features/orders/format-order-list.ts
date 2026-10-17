import type { Tone } from "@/ui/theme/tokens";

export function formatOrderSaleDateLabel(isoDate: string | null): string {
  if (!isoDate) {
    return "—";
  }
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) {
    return isoDate;
  }
  return `${day}/${month}/${year}`;
}

export function formatOrderTotalBrl(valorTotal: string | null): string {
  if (valorTotal == null || valorTotal.trim() === "") {
    return "—";
  }
  const amount = Number.parseFloat(valorTotal);
  if (!Number.isFinite(amount)) {
    return "—";
  }
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(amount);
}

const situacaoOsToneRules: { match: RegExp; tone: Tone }[] = [
  { match: /cancel/i, tone: "danger" },
  { match: /espera|aguard/i, tone: "warning" },
  { match: /produ|andamento|execu/i, tone: "accent" },
  { match: /conclu|finaliz|entreg/i, tone: "success" },
];

export function resolveEgestorSituacaoOsTone(label: string | null): Tone {
  if (!label) {
    return "neutral";
  }
  const normalized = label.toLocaleLowerCase("pt-BR");
  for (const rule of situacaoOsToneRules) {
    if (rule.match.test(normalized)) {
      return rule.tone;
    }
  }
  return "neutral";
}

export const situacaoOsTextToneClass: Record<Tone, string> = {
  neutral: "text-fg",
  brand: "text-brand",
  accent: "text-accent",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
};
