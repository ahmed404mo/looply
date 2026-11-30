"use server";
import "server-only";


import type { IslandName } from "@/features/explorer/content";
import { isLocale, type Locale } from "@/lib/i18n";
import prisma from "@/lib/prisma";
import { requireOwnedChild } from "@/server/auth/guards";
import { revalidatePath } from "next/cache";
import { parseIslandName } from "../schemas/explorer";
import {
  completeStory as completeStoryInService,
  consumeEnergy as consumeEnergyInService,
  markVideoWatched as markVideoWatchedInService,
} from "./service";

/** Every action re-checks ownership: a hidden input is never an authority. */
async function actionContext(
  childId: string,
  rawIslandName: string | null,
  formData: FormData,
) {
  const rawLocale = String(formData.get("locale") ?? "en");
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "en";
  let islandName: IslandName | null = null;
  if (rawIslandName !== null) {
    islandName = parseIslandName(rawIslandName);
    if (!islandName) throw new Error("Unknown island");
  }
  await requireOwnedChild(childId, locale);
  return { locale, islandName };
}

function revalidate(locale: Locale, childId: string) {
  revalidatePath(`/${locale}/play/${childId}`);
  revalidatePath(`/${locale}/dashboard`);
}

export async function markVideoWatched(
  childId: string,
  islandName: string,
  formData: FormData,
) {
  const context = await actionContext(childId, islandName, formData);
  if (!context.islandName) throw new Error("Unknown island");
  await markVideoWatchedInService(childId, context.islandName);
  revalidate(context.locale, childId);
}

export async function completeStory(
  childId: string,
  islandName: string,
  formData: FormData,
) {
  const context = await actionContext(childId, islandName, formData);
  if (!context.islandName) throw new Error("Unknown island");
  await completeStoryInService(childId, context.islandName);
  revalidate(context.locale, childId);
}

export async function consumeEnergy(childId: string, formData: FormData) {
  const context = await actionContext(childId, null, formData);
  await consumeEnergyInService(childId);
  revalidate(context.locale, childId);
}

/** Marks the stepping-stones map as played for this child (idempotent). */
export async function markMapSeen(childId: string, rawLocale: string) {
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "en";
  const { session } = await requireOwnedChild(childId, locale);
  await prisma.child.updateMany({
    where: { id: childId, parentId: session.user.id, mapSeenAt: null },
    data: { mapSeenAt: new Date() },
  });
}
