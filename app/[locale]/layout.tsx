import "@/styles/globals.css";
import { JsonLd } from "@/components/seo/JsonLd";
import { isLocale, locales } from "@/lib/i18n";
import { buildMetadata, buildStructuredData } from "@/lib/seo";
import type { Metadata } from "next";
import {
  Baloo_2,
  Baloo_Bhaijaan_2,
  Cairo,
  Corben,
  Poppins,
} from "next/font/google";
import { locale as getLocale } from "next/root-params";
import { notFound } from "next/navigation";

const poppins = Poppins({
  subsets: ["latin"],
  variable: "--poppins",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--cairo",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

// The landing page's display fonts, kept as variables so its scoped CSS uses
// the exact same metrics as Claude's export without a third-party <link>.
const baloo = Baloo_2({
  subsets: ["latin"],
  variable: "--baloo",
  display: "swap",
  weight: ["700", "800"],
});

const balooArabic = Baloo_Bhaijaan_2({
  subsets: ["arabic", "latin"],
  variable: "--baloo-arabic",
  display: "swap",
  weight: ["700", "800"],
});

// The room HUD chip uses a Cooper-Black-style rounded serif (OFL-licensed
// Corben); Arabic glyphs fall back to Baloo Bhaijaan 2, which harmonizes.
const corben = Corben({
  subsets: ["latin"],
  variable: "--cooper",
  display: "swap",
  weight: ["400", "700"],
});

// Font consolidation (r40): Nunito and Fredoka were dropped. Dashboard and
// book headings now use Baloo 2 / Baloo Bhaijaan 2 (already loaded for the
// landing), and dashboard/register body text uses Poppins / Cairo, so the
// whole app ships five families instead of seven.

type LocaleLayoutProps = { children: React.ReactNode; params: Promise<{ locale: string }> };

/** Required because `cacheComponents: true` needs root dynamic params prerendered. */
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  "use cache";
  // Only the locale root param is read, keeping this cacheable even on the
  // catch-all route whose `rest` param is request-specific.
  const value = await getLocale();
  return isLocale(value) ? buildMetadata({ locale: value, path: "/" }) : {};
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={`${poppins.variable} ${cairo.variable} ${baloo.variable} ${balooArabic.variable} ${corben.variable}`}
    >
      {/* The locale font comes from `html[lang]` in globals.css — no inline
          style, so the server and client trees always agree. */}
      <body className={locale === "ar" ? "font-cairo" : "font-poppins"}>
        {children}
        <JsonLd data={buildStructuredData(locale)} />
      </body>
    </html>
  );
}
