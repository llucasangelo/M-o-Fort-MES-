import { describe, expect, it } from "vitest";
import {
  refreshLifetimeDaysForRole,
  rotateRefreshSession,
  shouldRevokeFamilyOnRefreshFailure,
} from "./refresh-session";

describe("refreshLifetimeDaysForRole", () => {
  it("uses longer lifetime for sector terminals", () => {
    expect(refreshLifetimeDaysForRole("sector_terminal")).toBe(30);
    expect(refreshLifetimeDaysForRole("manager")).toBe(14);
  });
});

describe("rotateRefreshSession", () => {
  const now = new Date("2026-01-01T12:00:00Z");

  it("allows active sessions", () => {
    const result = rotateRefreshSession({
      sessionId: "s1",
      familyId: "f1",
      userId: "u1",
      revokedAt: null,
      expiresAt: new Date("2026-02-01T12:00:00Z"),
      replacedBySessionId: null,
      now,
    });
    expect(result.ok).toBe(true);
  });

  it("rejects replaced tokens (reuse)", () => {
    const result = rotateRefreshSession({
      sessionId: "s1",
      familyId: "f1",
      userId: "u1",
      revokedAt: null,
      expiresAt: new Date("2026-02-01T12:00:00Z"),
      replacedBySessionId: "s2",
      now,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("session_replaced");
      expect(shouldRevokeFamilyOnRefreshFailure(result.error)).toBe(true);
    }
  });
});
