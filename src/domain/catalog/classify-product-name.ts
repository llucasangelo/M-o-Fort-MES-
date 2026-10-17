import type {
  CatalogProductKind,
  NameClassificationRule,
  ProductNameClassificationConfig,
} from "./types";

function normalizeForMatch(value: string): string {
  return value.trim().toLocaleLowerCase("pt-BR");
}

/**
 * Picks a catalog kind from configurable substring rules (tenant seed data).
 */
export function classifyProductName(
  name: string,
  config: ProductNameClassificationConfig,
): CatalogProductKind {
  const normalizedName = normalizeForMatch(name);
  const ordered = [...config.rules].sort((a, b) => b.priority - a.priority);

  for (const rule of ordered) {
    const needle = normalizeForMatch(rule.contains);
    if (needle.length === 0) {
      continue;
    }
    if (normalizedName.includes(needle)) {
      return rule.kind;
    }
  }

  return config.defaultKind;
}

export function sortClassificationRules(
  rules: NameClassificationRule[],
): NameClassificationRule[] {
  return [...rules].sort((a, b) => b.priority - a.priority);
}
