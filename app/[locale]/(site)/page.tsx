import SiteFooter from "@/components/layout/SiteFooter";
import LandingEnhancements from "@/features/landing/components/LandingEnhancements";
import { LANDING_HTML } from "@/features/landing/components/landing-html";
import SiteNav from "@/features/landing/components/SiteNav";
import { isLocale, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import "@/styles/landing.css";
import "@/styles/site-nav.css";

type HomeProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: HomeProps): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? buildMetadata({ locale, path: "/" }) : {};
}

/**
 * Replaces each element's English copy with its `data-ar` sibling. All of the
 * translatable nodes in Claude's export contain plain text only, so this stays
 * a deterministic server-side pass (no language flash on first paint).
 */
function localize(html: string, locale: Locale): string {
  if (locale !== "ar") return html.replace(/\sdata-ar="[^"]*"/g, "");

  return html
    .replace(
      /(<[^>]*\sdata-ar="([^"]*)"[^>]*>)([^<]*)(<\/)/g,
      (_match, open: string, arabic: string, _english: string, close: string) =>
        `${open}${arabic}${close}`,
    )
    .replace(/\sdata-ar="[^"]*"/g, "");
}

export default async function HomePage({ params }: HomeProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <>
      <SiteNav locale={locale} />
      <div
        className="lobly-landing"
        dangerouslySetInnerHTML={{
          __html: localize(LANDING_HTML.replace(/__LOCALE__/g, locale), locale),
        }}
      />
      <SiteFooter locale={locale} />
      <LandingEnhancements />
    </>
  );
}
