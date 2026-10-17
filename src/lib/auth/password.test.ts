import { randomBytes, scryptSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";

describe("password hashing", () => {
  it("verifies a correct password", () => {
    const encoded = hashPassword("secret-pass");
    expect(verifyPassword("secret-pass", encoded)).toBe(true);
    expect(verifyPassword("wrong", encoded)).toBe(false);
  });

  it("still verifies legacy peppered hashes", () => {
    const pepper = "test-pepper-value-16";
    const salt = randomBytes(16);
    const hash = scryptSync(`secret:${pepper}`, salt, 64, { N: 16384, r: 8, p: 1 });
    const encoded = `scrypt$${salt.toString("base64url")}$${hash.toString("base64url")}`;
    expect(verifyPassword("secret", encoded, pepper)).toBe(true);
    expect(verifyPassword("secret", encoded, "other-pepper")).toBe(false);
  });
});
