import "server-only";

import prisma from "@/lib/prisma";
import { ENERGY_COST, MAX_ENERGY } from "../constants";

export class EnergyFullError extends Error {
  override name = "EnergyFullError";
}

export class NotEnoughTokensError extends Error {
  override name = "NotEnoughTokensError";
}

type ChargeableChild = {
  id: string;
  tokens: number;
  energy: number;
};

/**
 * Stars are the only currency for now. The conditions stay in the UPDATE so a
 * double-click cannot spend the same stars twice.
 */
export async function refillEnergy(child: ChargeableChild) {
  const updated = await prisma.child.updateMany({
    where: {
      id: child.id,
      tokens: { gte: ENERGY_COST },
      energy: { lt: MAX_ENERGY },
    },
    data: {
      tokens: { decrement: ENERGY_COST },
      energy: { increment: 1 },
    },
  });

  if (updated.count === 0) {
    if (child.tokens < ENERGY_COST) throw new NotEnoughTokensError();
    throw new EnergyFullError();
  }
  return updated;
}
