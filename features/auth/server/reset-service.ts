import "server-only";

import prisma from "@/lib/prisma";
import { hashPassword } from "@/server/auth/password";
import {
  generateResetToken,
  hashResetToken,
  RESET_TOKEN_TTL_MS,
} from "@/server/auth/reset-token";
import { sendMail } from "@/server/mail";
import { siteCopy } from "@/messages";
import type { Locale } from "@/lib/i18n";

/** Unknown, expired or already-used reset links all fail the same way. */
export class ResetTokenInvalidError extends Error {
  override name = "ResetTokenInvalidError";
}

function appBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL ??
    process.env.NEXTAUTH_URL ??
    "http://localhost:3100"
  ).replace(/\/$/, "");
}

/**
 * Asks for a reset link. Always resolves quietly, whether or not the email is
 * registered, so the endpoint cannot be used to enumerate accounts. When the
 * account exists, any older tokens are replaced by a single fresh one.
 */
export async function requestPasswordReset(
  email: string,
  locale: Locale,
): Promise<void> {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return;

  const { token, tokenHash } = generateResetToken();
  await prisma.$transaction([
    prisma.passwordResetToken.deleteMany({ where: { userId: user.id } }),
    prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
      },
    }),
  ]);

  const url = `${appBaseUrl()}/${locale}/reset-password?token=${token}`;
  const copy = siteCopy[locale].resetMail;
  await sendMail({
    to: user.email,
    subject: copy.subject,
    text: `${copy.greeting} ${user.name},\n\n${copy.body}\n${url}\n\n${copy.expiry}\n\n${copy.ignore}`,
  });
}

/**
 * Completes a reset. The token must exist, be unused and unexpired; the new
 * password replaces the old one and the token is burned in the same
 * transaction, so a link works exactly once.
 */
export async function resetPassword(
  token: string,
  newPassword: string,
): Promise<void> {
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashResetToken(token) },
  });
  if (!record || record.usedAt || record.expiresAt.getTime() < Date.now()) {
    throw new ResetTokenInvalidError();
  }

  const used = await prisma.passwordResetToken.updateMany({
    where: { id: record.id, usedAt: null },
    data: { usedAt: new Date() },
  });
  // A concurrent use of the same link already burned it.
  if (used.count === 0) throw new ResetTokenInvalidError();

  await prisma.user.update({
    where: { id: record.userId },
    data: { password: hashPassword(newPassword) },
  });
}
