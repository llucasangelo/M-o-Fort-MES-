import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1 } as const;
const KEY_LENGTH = 64;

export function hashPassword(password: string, pepper: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(deriveInput(password, pepper), salt, KEY_LENGTH, SCRYPT_OPTIONS);
  return `scrypt$${salt.toString("base64url")}$${hash.toString("base64url")}`;
}

export function verifyPassword(password: string, pepper: string, encoded: string): boolean {
  const parts = encoded.split("$");
  const [scheme, saltPart, hashPart] = parts;
  if (parts.length !== 3 || scheme !== "scrypt" || !saltPart || !hashPart) {
    return false;
  }
  const salt = Buffer.from(saltPart, "base64url");
  const expected = Buffer.from(hashPart, "base64url");
  const actual = scryptSync(deriveInput(password, pepper), salt, KEY_LENGTH, SCRYPT_OPTIONS);
  if (expected.length !== actual.length) {
    return false;
  }
  return timingSafeEqual(expected, actual);
}

function deriveInput(password: string, pepper: string): string {
  return `${password}:${pepper}`;
}
