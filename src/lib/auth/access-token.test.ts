import { describe, expect, it } from "vitest";
import { signAccessToken, verifyAccessToken } from "./access-token";

const secret = "unit-test-access-secret-min-32-chars";

describe("access token", () => {
  it("round-trips claims", async () => {
    const token = await signAccessToken(
      {
        userId: "user-1",
        organizationId: "org-1",
        sessionId: "session-1",
        role: "manager",
        sectorId: null,
      },
      secret,
    );
    const verified = await verifyAccessToken(token, secret);
    expect(verified).toEqual({
      userId: "user-1",
      organizationId: "org-1",
      sessionId: "session-1",
      role: "manager",
      sectorId: null,
    });
  });
});
