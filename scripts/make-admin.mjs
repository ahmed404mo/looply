/**
 * Make an admin account — admins are never created through the public
 * sign-up form (see server/auth/options.ts); they are seeded in the DB.
 *
 * Promote an existing account:
 *   node scripts/make-admin.mjs you@example.com
 *
 * Create a new admin account (password comes from the environment, never
 * from the command line or this file):
 *   ADMIN_PASSWORD='choose-a-strong-one' node scripts/make-admin.mjs you@example.com --create --name "Your Name"
 *
 * Uses the project's own DATABASE_URL from .env. Password hashing matches
 * server/auth/password.ts exactly (scrypt, stored as `salt:key` in hex).
 */
import { randomBytes, scryptSync } from "node:crypto";
import { PrismaClient } from "@prisma/client";

const email = (process.argv[2] || "").trim().toLowerCase();
const create = process.argv.includes("--create");
const nameFlag = process.argv.indexOf("--name");
const name = nameFlag > -1 ? process.argv[nameFlag + 1] : undefined;

if (!email || !email.includes("@")) {
  console.error("Usage: node scripts/make-admin.mjs <email> [--create --name \"Name\"]");
  process.exit(1);
}

const prisma = new PrismaClient();
try {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    const user = await prisma.user.update({
      where: { email },
      data: { role: "ADMIN" },
    });
    console.log(`Promoted ${user.email} (${user.name}) to ADMIN.`);
  } else if (create) {
    const password = process.env.ADMIN_PASSWORD;
    if (!password || password.length < 8) {
      console.error("Set ADMIN_PASSWORD (min 8 chars) in the environment to create the account.");
      process.exit(1);
    }
    const salt = randomBytes(16).toString("hex");
    const key = scryptSync(password, salt, 64).toString("hex");
    const user = await prisma.user.create({
      data: { email, name: name || "Admin", password: `${salt}:${key}`, role: "ADMIN" },
    });
    console.log(`Created ADMIN account ${user.email}.`);
  } else {
    console.error(`No account with email ${email}. Re-run with --create to create it.`);
    process.exit(1);
  }
} finally {
  await prisma.$disconnect();
}
