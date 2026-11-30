"use server";
import "server-only";


import { explorerContent } from "@/features/explorer/content";
import { isLocale } from "@/lib/i18n";
import prisma from "@/lib/prisma";
import { requireSession } from "@/server/auth/guards";
import { revalidatePath } from "next/cache";
import { isValidAddChildInput, readAddChildInput } from "../schemas/child";
import type { AddChildState } from "../types";
import { createChild } from "./service";

/** Every account created publicly is a PARENT, so new children belong to them. */
export async function addChildAction(
  _previous: AddChildState,
  formData: FormData,
): Promise<AddChildState> {
  const rawLocale = String(formData.get("locale") ?? "en");
  const locale = isLocale(rawLocale) ? rawLocale : "en";
  const copy = explorerContent[locale].dashboard.add;
  const session = await requireSession(locale);

  const input = readAddChildInput(formData);
  if (!isValidAddChildInput(input)) return { message: copy.error };

  const child = await createChild({
    parentId: session.user.id,
    name: input.name,
    path: input.path!,
    conditions: input.conditions,
    locale,
  });

  revalidatePath(`/${locale}/dashboard`);
  revalidatePath(`/${locale}/map/${child.id}`);
  return { ok: true, message: copy.success };
}

/** Parents can rename a child, switch its path, or adjust its needs later. */
export async function updateChildAction(
  _previous: AddChildState,
  formData: FormData,
): Promise<AddChildState> {
  const rawLocale = String(formData.get("locale") ?? "en");
  const locale = isLocale(rawLocale) ? rawLocale : "en";
  const copy = explorerContent[locale].dashboard.add;
  const session = await requireSession(locale);

  const childId = String(formData.get("childId") ?? "");
  const input = readAddChildInput(formData);
  if (!childId || !isValidAddChildInput(input)) return { message: copy.error };

  // Ownership check lives in the where clause, so a parent can never touch
  // another family's child by guessing an id.
  const updated = await prisma.child.updateMany({
    where: { id: childId, parentId: session.user.id },
    data: {
      name: input.name,
      path: input.path!,
      conditions: input.conditions.length ? input.conditions.join(", ") : null,
    },
  });
  if (updated.count === 0) return { message: copy.error };

  revalidatePath(`/${locale}/dashboard`);
  return { ok: true, message: copy.editSuccess };
}

/** Removing a child cascades to its islands, sessions and story progress. */
export async function deleteChildAction(
  _previous: AddChildState,
  formData: FormData,
): Promise<AddChildState> {
  const rawLocale = String(formData.get("locale") ?? "en");
  const locale = isLocale(rawLocale) ? rawLocale : "en";
  const copy = explorerContent[locale].dashboard.add;
  const session = await requireSession(locale);

  const childId = String(formData.get("childId") ?? "");
  if (!childId) return { message: copy.error };

  const deleted = await prisma.child.deleteMany({
    where: { id: childId, parentId: session.user.id },
  });
  if (deleted.count === 0) return { message: copy.error };

  revalidatePath(`/${locale}/dashboard`);
  return { ok: true, message: copy.deleteSuccess };
}
