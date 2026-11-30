import type { Locale } from "@/lib/i18n";

export type ChildPath = "NORMAL" | "SPECIAL_NEEDS";

export type AddChildState = { ok?: boolean; message?: string };

export type AddChildInput = {
  parentId: string;
  name: string;
  path: ChildPath;
  conditions: string[];
  locale: Locale;
};
