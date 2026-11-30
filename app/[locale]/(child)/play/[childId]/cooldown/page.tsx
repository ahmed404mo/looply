import GateFallback from "@/features/auth/components/GateFallback";
import LandscapeFrame from "@/features/explorer/components/LandscapeFrame";
import CooldownScene from "@/features/explorer/components/CooldownScene";
import { explorerContent } from "@/features/explorer/content";
import { isLocale, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { requireOwnedChild } from "@/server/auth/guards";
import { checkChildSession } from "@/features/explorer/server/session.service";
import type { Metadata } from "next";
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

async function CooldownContent({
  locale,
  childId,
}: {
  locale: Locale;
  childId: string;
}) {
  const { child } = await requireOwnedChild(childId, locale);
  const check = await checkChildSession(childId);
  if (check.canPlay) redirect(`/${locale}/child/${childId}`);

  const copy = explorerContent[locale].cooldown;

  return (
    <LandscapeFrame locale={locale}>
      <CooldownScene
        locale={locale}
        childName={child.name}
        timeLeftMs={check.timeLeftMs}
        playHref={`/${locale}/child/${childId}`}
        backHref={`/${locale}/dashboard`}
        copy={copy}
      />
    </LandscapeFrame>
  );
}
