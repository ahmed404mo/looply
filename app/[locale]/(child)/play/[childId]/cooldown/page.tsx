import GateFallback from "@/features/auth/components/GateFallback";
import LandscapeFrame from "@/features/explorer/components/LandscapeFrame";
import FlairHover from "@/components/interactions/FlairHover";
import { explorerContent } from "@/features/explorer/content";
import { isLocale, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { requireOwnedChild } from "@/server/auth/guards";
import { checkChildSession } from "@/features/explorer/server/session.service";
import { Moon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

type CooldownProps = { params: Promise<{ locale: string; childId: string }> };

export async function generateMetadata({ params }: CooldownProps): Promise<Metadata> {
  const { locale, childId } = await params;
  return isLocale(locale)
    ? buildMetadata({ locale, path: `/play/${childId}/cooldown`, index: false })
    : {};
}

export default async function CooldownPage({ params }: CooldownProps) {
  const { locale, childId } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <Suspense fallback={<GateFallback />}>
      <CooldownContent locale={locale} childId={childId} />
    </Suspense>
  );
}

function formatWait(ms: number, locale: Locale) {
  const minutes = Math.max(1, Math.ceil(ms / 60_000));
  const number = new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US");
  if (minutes < 60) {
    return locale === "ar"
      ? `${number.format(minutes)} دقيقة`
      : `${number.format(minutes)} min`;
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (locale === "ar") {
    return `${number.format(hours)} ساعة${rest ? ` و${number.format(rest)} دقيقة` : ""}`;
  }
  return `${number.format(hours)}h${rest ? ` ${number.format(rest)}m` : ""}`;
}

async function CooldownContent({
  locale,
  childId,
}: {
  locale: Locale;
  childId: string;
}) {
  const { child } = await requireOwnedChild(childId, locale);
  const check = await checkChildSession(childId);
  if (check.canPlay) redirect(`/${locale}/play/${childId}`);

  const copy = explorerContent[locale].cooldown;

  return (
    <LandscapeFrame locale={locale}>
    <main className="mx-auto flex w-full max-w-[720px] flex-col items-center px-4 pb-16 pt-6 text-center sm:px-6">
      <div className="grid size-20 place-items-center rounded-[28px] bg-[#FFF0B3] text-[#5B1FB0] sm:size-24">
        <Moon className="size-10 sm:size-12" aria-hidden />
      </div>
      <p
        className={`mt-6 text-[11px] font-extrabold uppercase text-[#B45309] sm:text-[12px] ${locale === "ar" ? "" : "tracking-[0.2em]"}`}
      >
        {copy.eyebrow}
      </p>
      <h1
        className={`mt-2 text-[30px] font-extrabold text-[#30214F] sm:text-[42px] ${locale === "ar" ? "" : "tracking-tight"}`}
      >
        {copy.title}
      </h1>
      <p className="mt-4 max-w-xl text-[14px] leading-7 text-[#625575] sm:text-[15px]">
        {copy.description}
      </p>

      <div className="mt-8 rounded-[28px] bg-white px-6 py-5 shadow-card sm:px-10">
        <p className="text-[12px] font-semibold text-[#B45309]">{copy.returnIn}</p>
        <p
          dir={locale === "ar" ? "rtl" : "ltr"}
          className="mt-1 text-[26px] font-extrabold text-[#5B1FB0] sm:text-[32px]"
        >
          {formatWait(check.timeLeftMs, locale)}
        </p>
        <p className="mt-1 text-[12px] font-semibold text-[#B45309]">{child.name}</p>
      </div>

      <Link
        href={`/${locale}/dashboard`}
        className="group relative mt-8 inline-flex min-h-12 items-center rounded-2xl bg-[#7B2FE0] px-6 text-[14px] font-bold text-white shadow-[0_10px_24px_-14px_rgba(123,47,224,0.8)] outline-offset-4 transition-colors duration-150 hover:bg-[#5B1FB0] focus-visible:outline-2 focus-visible:outline-[#7B2FE0] motion-reduce:transition-none"
      >
        <FlairHover color="#FFFFFF" />
        <span className="relative transition-colors duration-75 motion-safe:group-hover:text-[#5B1FB0] motion-safe:group-hover:delay-100">
          {copy.back}
        </span>
      </Link>
    </main>
    </LandscapeFrame>
  );
}
