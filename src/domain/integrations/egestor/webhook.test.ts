import { describe, expect, it } from "vitest";
import { parseEgestorWebhook } from "./webhook";

describe("parseEgestorWebhook", () => {
  const secret = "test-secret";

  it("accepts valid payload", () => {
    const result = parseEgestorWebhook(
      {
        action: "updated",
        module: "contatos",
        codigo: "42",
        date: "2026-01-01 10:00:00",
        securityToken: secret,
      },
      secret,
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.codigo).toBe("42");
    }
  });

  it("rejects invalid security token", () => {
    const result = parseEgestorWebhook(
      {
        action: "created",
        module: "vendas",
        codigo: "1",
        date: "2026-01-01",
        securityToken: "wrong",
      },
      secret,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.httpStatus).toBe(401);
    }
  });
});
