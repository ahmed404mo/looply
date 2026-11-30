const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

export type ResetField = "email" | "password" | "confirm";

/** Field-level outcomes the form maps to localized copy. */
export function validateResetEmail(email: string): ResetField | null {
  return EMAIL_PATTERN.test(email) ? null : "email";
}

export function validateNewPassword(
  password: string,
  confirm: string,
): ResetField | null {
  if (password.length < MIN_PASSWORD_LENGTH) return "password";
  if (password !== confirm) return "confirm";
  return null;
}
