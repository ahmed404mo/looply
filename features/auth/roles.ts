/** Client-safe role helpers — no Prisma or NextAuth imports here. */

export type UserRole = "ADMIN" | "PARENT";

/** Where a signed-in user lands. Parents manage, admins administer. */
export function homeForRole(role: string, locale: string): string {
  return role === "ADMIN" ? `/${locale}/admin` : `/${locale}/dashboard`;
}
