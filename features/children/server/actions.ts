"use server";
import "server-only";


import { explorerContent } from "@/features/explorer/content";
import { isLocale } from "@/lib/i18n";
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
