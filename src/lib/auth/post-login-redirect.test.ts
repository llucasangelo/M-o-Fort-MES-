import { describe, expect, it } from "vitest";
import { postLoginRedirectPath } from "./post-login-redirect";

describe("postLoginRedirectPath", () => {
  it("sends sector terminals to production", () => {
    expect(postLoginRedirectPath("sector_terminal", null)).toBe("/production");
  });

  it("honors a safe next path", () => {
    expect(postLoginRedirectPath("manager", "/orders")).toBe("/orders");
    expect(postLoginRedirectPath("manager", "//evil")).toBe("/");
  });
});
