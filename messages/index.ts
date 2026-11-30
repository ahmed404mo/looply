import type { Locale } from "@/lib/i18n";
import { ar } from "./ar";
import { en } from "./en";

export const siteCopy = { en, ar } as const satisfies Record<Locale, unknown>;

export type SiteCopy = (typeof siteCopy)["en"];
