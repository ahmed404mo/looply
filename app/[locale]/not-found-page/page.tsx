import { NotFoundView } from "@/app/[locale]/not-found";
import { isLocale } from "@/lib/i18n";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

/** Rewritten to by the catch-all route handler, which supplies the 404 status. */
export const metadata: Metadata = {
  title: "Page not found · Looply",
  robots: { index: false, follow: false },
};

export default async function BrandedNotFoundPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <NotFoundView locale={locale} />;
}
