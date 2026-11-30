import "server-only";

import { authOptions } from "@/server/auth/options";
import { homeForRole } from "@/features/auth/roles";
import prisma from "@/lib/prisma";
import type { Child } from "@prisma/client";
import { getServerSession, type Session } from "next-auth";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";

export type AppRole = "ADMIN" | "PARENT";

/** Server-only gate used by layouts, pages and Server Actions. */
export async function requireSession(
  locale: string,
  roles?: readonly AppRole[],
): Promise<Session> {
  // NextAuth creates a CSRF token with crypto.randomBytes before reading the
  // session. Under Cache Components that counts as unstable prerender data, so
  // mark the guard as request-time before it runs.
  await connection();
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || !session.user.role) {
    redirect(`/${locale}/login`);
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
