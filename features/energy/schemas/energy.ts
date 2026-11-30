import { isLocale } from "@/lib/i18n";
import type { RefillInput } from "../types";

export function readRefillInput(formData: FormData): RefillInput {
  const rawLocale = String(formData.get("locale") ?? "en");
  return {
    locale: isLocale(rawLocale) ? rawLocale : "en",
    childId: String(formData.get("childId") ?? "").trim(),
  };
}
