"use server";
import "server-only";


import { explorerContent } from "@/features/explorer/content";
import { requireOwnedChild } from "@/server/auth/guards";
import { revalidatePath } from "next/cache";
import { readRefillInput } from "../schemas/energy";
import type { EnergyState } from "../types";
import {
  EnergyFullError,
  NotEnoughTokensError,
  refillEnergy,
} from "./service";

/** No payment provider yet: ten stars restore one energy, up to MAX_ENERGY. */
export async function refillEnergyAction(
  _previous: EnergyState,
  formData: FormData,
): Promise<EnergyState> {
  const input = readRefillInput(formData);
  const copy = explorerContent[input.locale].energy;
  const { child } = await requireOwnedChild(input.childId, input.locale);

  try {
    await refillEnergy(child);
  } catch (error) {
    if (error instanceof NotEnoughTokensError) return { message: copy.noTokens };
    if (error instanceof EnergyFullError) return { message: copy.full };
    throw error;
  }

  revalidatePath(`/${input.locale}/dashboard`);
  revalidatePath(`/${input.locale}/play/${input.childId}`);
  return { ok: true, message: copy.success };
}
