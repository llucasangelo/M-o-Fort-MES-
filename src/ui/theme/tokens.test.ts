import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { isTheme, themeInitScript } from "./theme-script";
import { colorTokens, tones } from "./tokens";

const css = readFileSync(path.join(__dirname, "tokens.css"), "utf8");

function block(selector: string): string {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) throw new Error(`selector ${selector} not found`);
  return css.slice(start, css.indexOf("}", start));
}

function declaredVars(selector: string): Set<string> {
  return new Set([...block(selector).matchAll(/--([a-z0-9-]+)\s*:/g)].map((match) => match[1] ?? ""));
}

describe("design tokens", () => {
  const light = declaredVars(":root");
  const dark = declaredVars('[data-theme="dark"]');
  const themeBlock = block("@theme inline");

  it.each(colorTokens)("--%s is defined for light and dark themes", (token) => {
    expect(light.has(token)).toBe(true);
    expect(dark.has(token)).toBe(true);
  });

  it.each(colorTokens)("--%s is exposed to Tailwind as --color-%s", (token) => {
    expect(themeBlock).toContain(`--color-${token}: var(--${token});`);
  });

  it("light and dark themes declare the same set of variables", () => {
    expect([...dark].sort()).toEqual([...light].sort());
  });

  it("every tone has solid, soft and soft-fg tokens", () => {
    for (const tone of tones) {
      expect(colorTokens).toEqual(expect.arrayContaining([tone, `${tone}-soft`, `${tone}-soft-fg`]));
    }
  });

  it("removes the default Tailwind palette so only tokens can be used", () => {
    expect(themeBlock).toContain("--color-*: initial;");
  });
});

describe("theme script", () => {
  it("accepts only known themes", () => {
    expect(isTheme("dark")).toBe(true);
    expect(isTheme("light")).toBe(true);
    expect(isTheme("sepia")).toBe(false);
    expect(isTheme(undefined)).toBe(false);
  });

  it("is a self-contained IIFE reading the storage key", () => {
    expect(themeInitScript).toMatch(/^\(function\(\)\{/);
    expect(themeInitScript).toContain('localStorage.getItem("ui-theme")');
  });
});
