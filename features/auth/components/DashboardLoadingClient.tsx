"use client";

import { isLocale } from "@/lib/i18n";
import { useParams } from "next/navigation";
import DashboardLoading from "./DashboardLoading";

/**
 * DashboardLoading needs a synchronous locale. Route loading files get no
 * props and the group layouts must stay synchronous, so read the already
 * prerendered `locale` param in a tiny client wrapper instead of awaiting
 * runtime data in the fallback itself.
 */
export default function DashboardLoadingClient({
  section = "parent",
}: {
  section?: "parent" | "admin";
}) {
  const params = useParams<{ locale: string }>();
  const raw = params?.locale;
  const locale = typeof raw === "string" && isLocale(raw) ? raw : "en";

  return <DashboardLoading section={section} locale={locale} />;
}
