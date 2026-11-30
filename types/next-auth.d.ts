import type { DefaultSession } from "next-auth";

/** Roles mirror the Prisma `Role` enum — only parents and admins sign in. */
type UserRole = "ADMIN" | "PARENT";

declare module "next-auth" {
  interface User {
    role: UserRole;
  }

  interface Session {
    user: {
      id: string;
      role: UserRole;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: UserRole;
  }
}
