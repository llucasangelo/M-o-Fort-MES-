import { describe, expect, it } from "vitest";
import { isPublicPath } from "./public-paths";

describe("isPublicPath", () => {
  it("allows login and health", () => {
    expect(isPublicPath("/login")).toBe(true);
    expect(isPublicPath("/api/health")).toBe(true);
    expect(isPublicPath("/api/auth/login")).toBe(true);
  });

  it("blocks dashboard routes", () => {
    expect(isPublicPath("/")).toBe(false);
    expect(isPublicPath("/orders")).toBe(false);
    expect(isPublicPath("/api/orders/1/finish")).toBe(false);
  });
});
