"use server";
import "server-only";


import { explorerContent } from "@/features/explorer/content";
import { isLocale } from "@/lib/i18n";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import { requireSession } from "@/server/auth/guards";
import prisma from "@/lib/prisma";
import { siteCopy } from "@/messages";
import { readRegisterInput, validateRegisterInput } from "../schemas/register";
import { validateNewPassword, validateResetEmail } from "../schemas/reset";
import type {
  ForgotPasswordState,
  RegisterState,
  ResetPasswordState,
} from "../types";
import {
  requestPasswordReset,
  resetPassword,
  ResetTokenInvalidError,
} from "./reset-service";
import { EmailTakenError, registerParent } from "./service";

type ErrorDetails = {
  name: string;
  code?: string;
  message: string;
};

function errorDetails(error: unknown): ErrorDetails {
  if (error instanceof Error) {
    const code =
      typeof error === "object" && "code" in error
        ? String(error.code)
        : undefined;
    return { name: error.name, code, message: error.message };
  }
  return { name: typeof error, message: String(error) };
}

/**
 * Thin request boundary: resolve locale, validate, call the feature service,
 * then translate failures back into the form's state. Business logic lives in
 * `service.ts`, not here.
 */
export async function registerAction(
  _previous: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const locale = isLocale(String(formData.get("locale")))
    ? (String(formData.get("locale")) as "en" | "ar")
    : "en";
  const copy = siteCopy[locale].signup;

  const input = readRegisterInput(formData);
  const invalid = validateRegisterInput(input);

  if (invalid.length > 0) {
    console.warn("[registerAction] validation failed", {
      locale,
      fields: invalid,
    });
    const fieldErrors: RegisterState["fieldErrors"] = {};
    for (const field of invalid) {
      fieldErrors[field] = copy.validation[field];
    }
    return { fieldErrors, message: copy.error };
  }

  try {
    await registerParent(input);
    return { ok: true };
  } catch (error) {
    if (error instanceof EmailTakenError) {
      return {
        fieldErrors: { email: copy.emailTaken },
        message: copy.emailTaken,
      };
    }
    console.error("[registerAction] registration failed", {
      locale,
      ...errorDetails(error),
    });
    return { message: copy.serviceError };
  }
}

/**
 * Forgot-password boundary, same shape as registerAction: locale-aware copy,
 * validation at the edge, feature service behind it. The request action never
 * reveals whether the email exists.
 */
export async function requestResetAction(
  _previous: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const locale = isLocale(String(formData.get("locale")))
    ? (String(formData.get("locale")) as "en" | "ar")
    : "en";
  const copy = siteCopy[locale].forgot;

  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (validateResetEmail(email)) {
    return { fieldErrors: { email: copy.invalidEmail }, message: copy.error };
  }

  try {
    await requestPasswordReset(email, locale);
    return { ok: true };
  } catch (error) {
    console.error("[requestResetAction] failed", {
      locale,
      ...errorDetails(error),
    });
    return { message: copy.error };
  }
}

/** Completes a reset: the link token plus a fresh password. */
export async function resetPasswordAction(
  _previous: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const locale = isLocale(String(formData.get("locale")))
    ? (String(formData.get("locale")) as "en" | "ar")
    : "en";
  const copy = siteCopy[locale].reset;

  const token = String(formData.get("token") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  const invalidField = validateNewPassword(password, confirm);
  if (invalidField) {
    return {
      fieldErrors: {
        [invalidField]:
          invalidField === "password" ? copy.tooShort : copy.mismatch,
      },
      message: copy.error,
    };
  }
  if (!token) {
    return { message: copy.invalid };
  }

  try {
    await resetPassword(token, password);
    return { ok: true };
  } catch (error) {
    if (error instanceof ResetTokenInvalidError) {
      return { message: copy.invalid };
    }
    console.error("[resetPasswordAction] failed", {
      locale,
      ...errorDetails(error),
    });
    return { message: copy.error };
  }
}

/**
 * Signed-in password change from the parent dashboard settings card. The
 * current password gates the change, so a stolen session alone is not enough.
 */
export async function changePasswordAction(
  _previous: { ok?: boolean; message?: string },
  formData: FormData,
): Promise<{ ok?: boolean; message?: string }> {
  const rawLocale = String(formData.get("locale") ?? "en");
  const locale = isLocale(rawLocale) ? rawLocale : "en";
  const design = explorerContent[locale].dashboard.design;
  const session = await requireSession(locale);

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (next.length < 8) return { message: design.changeShort };
  if (next !== confirm) return { message: design.changeMismatch };

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user || !verifyPassword(current, user.password)) {
    return { message: design.changeWrong };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashPassword(next) },
  });
  return { ok: true, message: design.changeOk };
}
