import "server-only";

import { createHash, randomBytes } from "node:crypto";

/**
 * Password reset tokens are random 32-byte hex strings. Only their SHA-256
 * hash is stored, so a database leak does not hand out usable links.
 *
 * Server-only: the Node crypto module must never be bundled into client code.
 */

export const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // one hour

export function generateResetToken(): { token: string; tokenHash: string } {
  const token = randomBytes(32).toString("hex");
  return { token, tokenHash: hashResetToken(token) };
}

export function hashResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
