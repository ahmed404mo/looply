import type { RegisterField, RegisterInput, RegisterPath } from "../types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

function readPath(value: string): RegisterPath {
  return value === "SPECIAL_NEEDS" ? "SPECIAL_NEEDS" : "NORMAL";
}

/** Turns untrusted FormData into the feature's own input shape. */
export function readRegisterInput(formData: FormData): RegisterInput {
  return {
    name: String(formData.get("name") ?? "").trim(),
    childName: String(formData.get("childName") ?? "").trim(),
    email: String(formData.get("email") ?? "")
      .trim()
      .toLowerCase(),
    password: String(formData.get("password") ?? ""),
    path: readPath(String(formData.get("path") ?? "NORMAL")),
    conditions: formData
      .getAll("conditions")
      .map((value) => String(value).trim())
      .filter(Boolean),
    consent: formData.get("consent") === "on",
  };
}

/**
 * Returns field keys only; the action maps them to the active locale's copy.
 * No dependency on Prisma or NextAuth, so this can be reused/tested on its own.
 */
export function validateRegisterInput(input: RegisterInput): RegisterField[] {
  const invalid: RegisterField[] = [];

  if (!input.name) invalid.push("name");
  if (!input.childName) invalid.push("childName");
  if (!EMAIL_PATTERN.test(input.email)) invalid.push("email");
  if (input.password.length < MIN_PASSWORD_LENGTH) invalid.push("password");
  if (input.path === "SPECIAL_NEEDS" && input.conditions.length === 0) {
    invalid.push("conditions");
  }
  if (!input.consent) invalid.push("consent");

  return invalid;
}
