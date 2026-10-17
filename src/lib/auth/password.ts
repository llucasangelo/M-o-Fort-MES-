import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1 } as const;
const KEY_LENGTH = 64;

/** Password hashes are self-contained (salt in string); not tied to deploy env secrets. */
export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, KEY_LENGTH, SCRYPT_OPTIONS);
  return `scrypt2$${salt.toString("base64url")}$${hash.toString("base64url")}`;
}

/**
 * Verifies scrypt2 (portable) hashes. Legacy scrypt$ hashes used AUTH_REFRESH_TOKEN_PEPPER
 * and only work when that pepper matches the environment that created the user.
 */
export function verifyPassword(
  password: string,
  encoded: string,
  legacyPepper?: string,
): boolean {
  const parts = encoded.split("$");
  const [scheme, saltPart, hashPart] = parts;
  if (parts.length !== 3 || !saltPart || !hashPart) {
    return false;
  }
  const salt = Buffer.from(saltPart, "base64url");
  const expected = Buffer.from(hashPart, "base64url");

  let actual: Buffer;
  if (scheme === "scrypt2") {
    actual = scryptSync(password, salt, KEY_LENGTH, SCRYPT_OPTIONS);
  } else if (scheme === "scrypt" && legacyPepper) {
    actual = scryptSync(`${password}:${legacyPepper}`, salt, KEY_LENGTH, SCRYPT_OPTIONS);
  } else {
    return false;
  }

  if (expected.length !== actual.length) {
    return false;
  }
  return timingSafeEqual(expected, actual);
}
