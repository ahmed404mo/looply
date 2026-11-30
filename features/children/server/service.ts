import "server-only";

import prisma from "@/lib/prisma";
import type { AddChildInput } from "../types";

/**
 * A new child starts with an empty wallet and a full daily energy bar. Both
 * defaults live in `prisma/schema.prisma`, so children never reach into the
 * energy feature's internals.
 */
export async function createChild(input: AddChildInput) {
  return prisma.child.create({
    data: {
      parentId: input.parentId,
      name: input.name,
      path: input.path,
      // Stored on the child, so adding a second child can pick its own needs.
      conditions: input.conditions.length ? input.conditions.join(", ") : null,
    },
  });
}
