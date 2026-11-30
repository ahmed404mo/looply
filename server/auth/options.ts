import "server-only";

import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import type { Role } from "@prisma/client";
import prisma from "@/lib/prisma";
import { verifyPassword } from "@/server/auth/password";
import { checkRateLimit, resetRateLimit } from "@/server/auth/rate-limit";

/**
 * One auth config shared by the route handler and every server-side guard.
 * New accounts are always PARENT; ADMIN accounts are seeded in the database,
 * never created through the public sign-up form.
 */
export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  // Stay signed in for 30 days; the sign-in page only returns after an
  // explicit sign-out.
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
  jwt: { maxAge: 60 * 60 * 24 * 30 },
  // Locale-neutral entry: app/login redirects to /{locale}/login based on
  // the request language, so Arabic users are not dumped on the English
  // sign-in page after an auth error.
  pages: { signIn: "/login", error: "/login" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = credentials.email.trim().toLowerCase();
        // Brute-force guard: at most 10 attempts per account per 15 minutes
        // (in-memory, see rate-limit.ts). A successful sign-in resets it.
        const limitKey = `login:${email}`;
        if (!checkRateLimit(limitKey, 10, 15 * 60 * 1000)) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || user.disabledAt) return null;
        if (!verifyPassword(credentials.password, user.password)) {
          // One generic message for both cases: no account enumeration.
          return null;
        }
        resetRateLimit(limitKey);

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role as Role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    },
  },
};
