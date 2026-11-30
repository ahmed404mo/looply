/* eslint-disable @next/next/no-img-element -- static SVG logo */
import FlairHover from "@/components/interactions/FlairHover";
import SiteFooter from "@/components/layout/SiteFooter";
import type { Locale } from "@/lib/i18n";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

/**
 * Copy lives here rather than in `content.ts` for the same reason the footer's
 * labels do: this is chrome, not page copy, and it must not pull the whole home
 * dictionary into every route that ships the 404 boundary.
 */
const COPY = {
  en: {
    metaTitle: "Page not found · Looply",
    code: "404",
    title: "This island isn’t on the map",
    body: "The page you’re looking for may have moved, or the link was mistyped. Let’s head back somewhere friendly.",
    home: "Back to home",
    other: "النسخة العربية",
    otherLabel: "Switch to Arabic",
  },
  ar: {
    metaTitle: "الصفحة غير موجودة · Looply",
    code: "٤٠٤",
    title: "الجزيرة دي مش على الخريطة",
    body: "الصفحة اللي بتدور عليها يمكن اتنقلت أو اللينك مكتوب غلط. خلينا نرجّعك لمكان مألوف.",
    home: "الرجوع للرئيسية",
    other: "English version",
    otherLabel: "Switch to English",
  },
} as const satisfies Record<Locale, unknown>;

// A locale-dependent title would block the 404 shell under Cache Components;
// a static title keeps the boundary prerenderable.
export const metadata: Metadata = { title: COPY.en.metaTitle };

/**
 * Shown for any `notFound()` thrown below `[locale]` — and for URLs that only
 * match the locale segment. It renders inside the root layout (so `lang`, `dir`
 * and the locale font are already correct) but outside `(site)`, so it brings
 * its own wordmark instead of the fixed navbar: a dead end should not offer a
 * menu, just a way home.
 */
export default function NotFound() {
  return <NotFoundView locale="en" />;
}

export function NotFoundView({ locale }: { locale: Locale }) {
  const text = COPY[locale];
  const other: Locale = locale === "ar" ? "en" : "ar";

  return (
    <div className="flex min-h-svh flex-col">
      <main className="lobly-pattern-bg relative isolate grid flex-1 place-items-center overflow-hidden px-5 py-6 sm:px-8">
      {/* Two soft washes keep the empty page from reading as an error screen. */}
      <div
        aria-hidden
        className="pointer-events-none !absolute -top-24 -start-24 h-[340px] w-[340px] rounded-full bg-[#FFF0B3]/80 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none !absolute -bottom-32 -end-20 h-[380px] w-[380px] rounded-full bg-[#FFD23F]/25 blur-3xl"
      />

      <div className="relative flex w-full max-w-[560px] flex-col items-center text-center">
        <Link
          href={`/${locale}?from=logo`}
          style={{
            fontFamily:
              "var(--poppins), var(--cairo), ui-sans-serif, system-ui, sans-serif",
          }}
          className="text-[24px] leading-[35px] font-bold text-[#5B1FB0] outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#7B2FE0] lg:text-[28px]"
        ><img src="/brand/looply-logo.svg" alt="Looply" style={{ height: 64, width: "auto" }} /></Link>

        {/* The 404 artwork: the same character family as the home mascot, drawn
            for this dead end. Transparent PNG, so it floats on the page's own
            background with no card behind it. */}
        <div className="mt-3" style={{ height: "min(340px, 34svh)", aspectRatio: "270 / 480" }}>
          <div
            aria-hidden
            className="lobly-sprite-404 lobly-float h-full w-full motion-reduce:hidden"
          />
          <Image
            src="/explorer-kidz/home/notfound-still.webp"
            alt=""
            aria-hidden
            width={270}
            height={480}
            sizes="(min-width: 640px) 220px, 190px"
            loading="eager"
            fetchPriority="high"
            className="hidden h-full w-full object-contain motion-reduce:block"
          />
        </div>

        <p className="mt-1 text-[48px] leading-none font-extrabold text-[#5B1FB0] sm:text-[56px]">
          {text.code}
        </p>

        <h1 className="mt-4 text-[24px] leading-[1.35] font-bold text-[#30214F] sm:text-[30px]">
          {text.title}
        </h1>
        <p className="mt-3 max-w-[430px] text-[16px] leading-7 text-[#746585] sm:text-[17px]">
          {text.body}
        </p>

        <Link
          href={`/${locale}?from=logo`}
          className="group relative mt-8 flex h-14 w-full max-w-[280px] items-center justify-center rounded-full bg-[#7B2FE0] px-8 text-[16px] font-bold text-white shadow-[0_18px_30px_-12px_rgba(123,47,224,0.65)] outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#7B2FE0] motion-reduce:hover:bg-[#5B1FB0] sm:w-auto sm:max-w-none sm:text-[18px]"
        >
          <FlairHover color="#FFFFFF" />
          <span className="relative transition-colors duration-75 motion-safe:group-hover:text-[#5B1FB0] motion-safe:group-hover:delay-100">
            {text.home}
          </span>
        </Link>

        <Link
          href={`/${other}`}
          aria-label={text.otherLabel}
          className="mt-5 rounded-full px-3 py-1 text-[15px] font-bold text-[#B45309] underline-offset-4 outline-offset-2 transition-colors hover:text-[#5B1FB0] hover:underline focus-visible:outline-2 focus-visible:outline-[#7B2FE0]"
        >
          {text.other}
        </Link>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
