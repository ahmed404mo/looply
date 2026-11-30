import "server-only";

import { authOptions } from "@/server/auth/options";
import { homeForRole } from "@/features/auth/roles";
import prisma from "@/lib/prisma";
import type { Child } from "@prisma/client";
import { getServerSession, type Session } from "next-auth";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";

export type AppRole = "ADMIN" | "PARENT";

/**
 * Re-validates a JWT session against the database. Tokens live up to 30
 * days, and since sign-in the account may have been deleted or disabled by
 * an admin, or its role may have changed — the token alone must not keep
 * any of that alive. Returns the session carrying the database's current
 * role, or null when the account is gone or disabled. A database error
 * keeps the session as-is: a transient outage must not sign everyone out;
 * only a definitive answer invalidates the token.
 */
export async function validateSessionUser(
  session: Session | null,
): Promise<Session | null> {
  if (!session?.user?.id) return null;
  let user: { role: AppRole; disabledAt: Date | null } | null;
  try {
    user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true, disabledAt: true },
    });
  } catch {
    return session;
  }
  if (!user || user.disabledAt) return null;
  session.user.role = user.role;
  return session;
}

/**
 * Server-only gate used by layouts, pages and Server Actions.
 * `signedOutPath` overrides where a visitor with no session is sent —
 * content routes point it at registration so content never opens directly.
 */
export async function requireSession(
  locale: string,
  roles?: readonly AppRole[],
  signedOutPath?: string,
): Promise<Session> {
  // NextAuth creates a CSRF token with crypto.randomBytes before reading the
  // session. Under Cache Components that counts as unstable prerender data, so
  // mark the guard as request-time before it runs.
  await connection();
  const session = await validateSessionUser(await getServerSession(authOptions));
  if (!session?.user?.id || !session.user.role) {
    redirect(signedOutPath ?? `/${locale}/login`);
  }

  const role = session.user.role as AppRole;
  if (roles && !roles.includes(role)) {
    redirect(homeForRole(role, locale));
  }
  return session;
}

/** A parent (or admin) may only reach their own children. */
export async function requireOwnedChild(
  childId: string,
  locale: string,
): Promise<{ session: Session; child: Child }> {
  const session = await requireSession(locale);
  if (!childId) notFound();
  const child = await prisma.child.findFirst({
    where: { id: childId, parentId: session.user.id },
  });
  if (!child) notFound();
  return { session, child };
}
