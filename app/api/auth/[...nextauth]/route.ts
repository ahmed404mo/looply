import NextAuth from "next-auth";
import { authOptions } from "@/server/auth/options";

// scrypt (password hashing) and Prisma both need Node — with Cache Components
// that is the default, and a `runtime` export is no longer allowed here.
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
