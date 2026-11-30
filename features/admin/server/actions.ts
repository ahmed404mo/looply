"use server";
import "server-only";

import { MAX_ENERGY } from "@/features/energy/constants";
import { explorerContent } from "@/features/explorer/content";
import { isLocale } from "@/lib/i18n";
import prisma from "@/lib/prisma";
import { requireSession } from "@/server/auth/guards";
import { hashPassword } from "@/server/auth/password";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type AdminActionState = { ok?: boolean; message?: string };

function localeOf(formData: FormData) {
  const raw = String(formData.get("locale") ?? "en");
  return isLocale(raw) ? raw : "en";
}

/** Disable or re-enable a parent account. Admins and self are protected. */
export async function setUserDisabledAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const locale = localeOf(formData);
  const copy = explorerContent[locale].admin.manage;
  const session = await requireSession(locale, ["ADMIN"]);

  const userId = String(formData.get("userId") ?? "");
  const disable = formData.get("disable") === "1";
  if (!userId) return { message: copy.genericError };

  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target || target.id === session.user.id || target.role === "ADMIN") {
    return { message: copy.protectedAccount };
  }

  await prisma.user.update({
    where: { id: target.id },
    data: { disabledAt: disable ? new Date() : null },
  });
  revalidatePath(`/${locale}/admin`);
  return { ok: true, message: disable ? copy.disabledOk : copy.enabledOk };
}

/**
 * Set a new password for a parent. No email goes out (SMTP is not wired), so
 * the admin tells the parent the new password out of band.
 */
export async function resetUserPasswordAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const locale = localeOf(formData);
  const copy = explorerContent[locale].admin.manage;
  await requireSession(locale, ["ADMIN"]);

  const userId = String(formData.get("userId") ?? "");
  const next = String(formData.get("next") ?? "");
  if (next.length < 8) return { message: copy.passwordShort };

  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target || target.role === "ADMIN") {
    return { message: copy.protectedAccount };
  }

  await prisma.user.update({
    where: { id: target.id },
    data: { password: hashPassword(next) },
  });
  return { ok: true, message: copy.passwordOk };
}

/** Grant or revoke ADMIN by email. You can never change your own role. */
export async function setUserRoleAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const locale = localeOf(formData);
  const copy = explorerContent[locale].admin.manage;
  const session = await requireSession(locale, ["ADMIN"]);

  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const makeAdmin = formData.get("makeAdmin") === "1";

  const target = await prisma.user.findUnique({ where: { email } });
  if (!target) return { message: copy.noAccount };
  if (target.id === session.user.id) return { message: copy.roleSelf };

  await prisma.user.update({
    where: { id: target.id },
    data: { role: makeAdmin ? "ADMIN" : "PARENT" },
  });
  revalidatePath(`/${locale}/admin`);
  return { ok: true, message: copy.roleOk };
}

/**
 * Support tool: adjust a child's energy. mode=full tops up to the daily
 * maximum (legacy refill), mode=add adds N, mode=set sets exactly N.
 * Admin amounts may exceed the daily maximum on purpose — support grants
 * bonus energy; the parent-side purchase cap still applies to parents.
 */
export async function refillChildEnergyAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const locale = localeOf(formData);
  const copy = explorerContent[locale].admin.manage;
  const session = await requireSession(locale, ["ADMIN"]);

  const childId = String(formData.get("childId") ?? "");
  if (!childId) return { message: copy.genericError };

  const mode = String(formData.get("mode") ?? "full");
  if (mode === "full") {
    await prisma.child.update({
      where: { id: childId },
      data: { energy: MAX_ENERGY },
    });
  } else {
    const amount = Number.parseInt(String(formData.get("amount") ?? ""), 10);
    if (!Number.isInteger(amount) || amount < 0 || amount > 99) {
      return { message: copy.energyBadAmount };
    }
    if (mode === "add") {
      if (amount === 0) return { message: copy.energyBadAmount };
      await prisma.child.update({
        where: { id: childId },
        data: { energy: { increment: amount } },
      });
    } else if (mode === "set") {
      await prisma.child.update({
        where: { id: childId },
        data: { energy: amount },
      });
    } else {
      return { message: copy.genericError };
    }
  }
  console.info(
    `[admin] energy ${mode} by ${session.user.email} on child ${childId}`,
  );
  revalidatePath(`/${locale}/admin`);
  return { ok: true, message: copy.energyOk };
}

/**
 * Delete a whole family: the parent plus every explorer, with island
 * progress, play sessions and chapter progress removed by the schema's
 * cascades. The confirm step makes the admin retype the family's email;
 * admin accounts and the signed-in admin can never be deleted here.
 */
export async function deleteFamilyAction(
  _previous: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const locale = localeOf(formData);
  const copy = explorerContent[locale].admin.manage;
  const session = await requireSession(locale, ["ADMIN"]);

  const userId = String(formData.get("userId") ?? "");
  const confirmEmail = String(formData.get("confirmEmail") ?? "")
    .trim()
    .toLowerCase();
  if (!userId) return { message: copy.genericError };

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      role: true,
      children: { select: { id: true } },
    },
  });
  if (!target || target.role === "ADMIN" || target.id === session.user.id) {
    return { message: copy.protectedAccount };
  }
  if (confirmEmail !== target.email.toLowerCase()) {
    return { message: copy.deleteEmailMismatch };
  }

  const childIds = target.children.map((child) => child.id);
  const [islands, sessions, chapters] = await Promise.all([
    prisma.islandProgress.count({ where: { childId: { in: childIds } } }),
    prisma.playSession.count({ where: { childId: { in: childIds } } }),
    prisma.chapterProgress.count({ where: { childId: { in: childIds } } }),
  ]);

  await prisma.child.deleteMany({ where: { parentId: target.id } });
  await prisma.user.delete({ where: { id: target.id } });
  console.info(
    `[admin] family deleted by ${session.user.email}: ${target.email} ` +
      `(${childIds.length} explorers, ${islands} island records, ` +
      `${sessions} play sessions, ${chapters} chapter records)`,
  );
  revalidatePath(`/${locale}/admin`);
  redirect(`/${locale}/admin`);
}
