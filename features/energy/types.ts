import type { Locale } from "@/lib/i18n";

export type EnergyState = { ok?: boolean; message?: string };

export type RefillInput = {
  locale: Locale;
  childId: string;
};
