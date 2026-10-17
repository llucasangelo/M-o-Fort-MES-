import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";

describe("password hashing", () => {
  it("verifies a correct password", () => {
    const pepper = "test-pepper-value-16";
    const encoded = hashPassword("secret-pass", pepper);
    expect(verifyPassword("secret-pass", pepper, encoded)).toBe(true);
    expect(verifyPassword("wrong", pepper, encoded)).toBe(false);
  });
});
