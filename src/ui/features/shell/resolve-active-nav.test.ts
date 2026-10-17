import { describe, expect, it } from "vitest";
import { appNavGroupDefs } from "./nav-config";
import { isAppNavItemActive, resolveAppNavGroups } from "./resolve-active-nav";

describe("isAppNavItemActive", () => {
  it("highlights Painel only on the root path", () => {
    expect(isAppNavItemActive("/", "painel")).toBe(true);
    expect(isAppNavItemActive("/orders", "painel")).toBe(false);
  });

  it("highlights Pedidos for nested order routes", () => {
    expect(isAppNavItemActive("/orders", "pedidos")).toBe(true);
    expect(isAppNavItemActive("/orders/new", "pedidos")).toBe(true);
    expect(isAppNavItemActive("/production", "pedidos")).toBe(false);
  });

  it("highlights Produção for the whole production area", () => {
    expect(isAppNavItemActive("/production", "producao")).toBe(true);
    expect(isAppNavItemActive("/production/op-1", "producao")).toBe(true);
    expect(isAppNavItemActive("/production/board", "producao")).toBe(true);
    expect(isAppNavItemActive("/production/priorities", "producao")).toBe(true);
  });

  it("highlights Configurações on admin settings", () => {
    expect(isAppNavItemActive("/admin/settings", "configuracoes")).toBe(true);
    expect(isAppNavItemActive("/admin/users", "configuracoes")).toBe(false);
  });
});

describe("resolveAppNavGroups", () => {
  it("marks exactly one item active on order detail", () => {
    const groups = resolveAppNavGroups("/orders/42", appNavGroupDefs);
    const active = groups.flatMap((g) => g.items).filter((item) => item.active);
    expect(active).toHaveLength(1);
    expect(active[0]?.id).toBe("pedidos");
  });
});
