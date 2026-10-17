import { afterEach, describe, expect, it, vi } from "vitest";
import { ok } from "@/domain/result";
import { POST } from "./route";

vi.mock("@/lib/auth/run-login", () => ({
  runLogin: vi.fn(),
}));

vi.mock("@/lib/rate-limit/limiter", () => ({
  consumeRateLimit: vi.fn(async () => ({ allowed: true })),
}));

const { runLogin } = await import("@/lib/auth/run-login");

describe("POST /api/auth/login", () => {
  afterEach(() => {
    vi.mocked(runLogin).mockReset();
  });

  it("sets auth cookies on success", async () => {
    vi.mocked(runLogin).mockResolvedValue(
      ok({
        accessToken: "access-token",
        refreshToken: "refresh-token",
        refreshMaxAgeSeconds: 3600,
        user: {
          id: "u1",
          organizationId: "o1",
          email: "a@b.com",
          name: "Admin",
          role: "admin",
          sectorId: null,
        },
      }),
    );

    const response = await POST(
      new Request("http://localhost/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "a@b.com", password: "secret" }),
      }),
    );

    expect(response.status).toBe(200);
    const setCookie = response.headers.getSetCookie();
    expect(setCookie.some((value) => value.startsWith("pms_at="))).toBe(true);
    expect(setCookie.some((value) => value.startsWith("pms_rt="))).toBe(true);
  });

  it("returns uniform error on failure", async () => {
    vi.mocked(runLogin).mockResolvedValue({
      ok: false,
      error: { code: "invalid_credentials", message: "E-mail ou senha inválidos." },
    });

    const response = await POST(
      new Request("http://localhost/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "a@b.com", password: "wrong" }),
      }),
    );

    expect(response.status).toBe(401);
    const body = (await response.json()) as { error: { message: string } };
    expect(body.error.message).toBe("E-mail ou senha inválidos.");
  });
});
