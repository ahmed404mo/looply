import "server-only";

import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * Password hashing with Node's own crypto — no native bcrypt dependency.
 * Stored shape is `salt:key`, both hex, with a 64-byte scrypt key.
 *
 * Server-only: the Node crypto module must never be bundled into client code.
 */

const KEY_LENGTH = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const key = scryptSync(password, salt, KEY_LENGTH).toString("hex");
  return `${salt}:${key}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, key] = stored.split(":");
  if (!salt || !key) return false;

  const expected = Buffer.from(key, "hex");
  const actual = scryptSync(password, salt, KEY_LENGTH);
  // `timingSafeEqual` throws on length mismatch, so compare the lengths first.
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}
