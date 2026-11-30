import "server-only";

import prisma from "@/lib/prisma";
import { hashPassword } from "@/server/auth/password";
import type { RegisterInput } from "../types";

/** A duplicate email is the only Prisma error the form needs to explain. */
export class EmailTakenError extends Error {
  override name = "EmailTakenError";
}

/**
 * Public sign-up always creates a PARENT. "NORMAL" stores no special needs;
 * "SPECIAL_NEEDS" stores the chosen labels on the parent so later steps can
 * start from the right path. The first child is seeded from the form too.
 */
export async function registerParent(input: RegisterInput): Promise<void> {
  try {
    // User and first child succeed or fail together — no orphan accounts.
    await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: input.name,
          email: input.email,
          password: hashPassword(input.password),
          role: "PARENT",
          specialNeeds:
            input.path === "SPECIAL_NEEDS" ? input.conditions.join(", ") : null,
        },
      });

      await tx.child.create({
        data: {
          parentId: user.id,
          name: input.childName,
          path: input.path,
        },
      });
    });
  } catch (error) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? String(error.code)
        : "";
    if (code === "P2002") throw new EmailTakenError();
    // Anything else stays opaque to the caller.
    throw error;
  }
}
