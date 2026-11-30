import GateFallback from "@/features/auth/components/GateFallback";
import JourneyMap from "@/features/explorer/components/JourneyMap";
import {
  checkChildSession,
  startChildSession,
} from "@/features/explorer/server/session.service";
import { isLocale, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { requireOwnedChild } from "@/server/auth/guards";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

type JourneyProps = {
  params: Promise<{ locale: string; childId: string }>;
};

// Child ids are created at runtime; this route renders on request.
export async function generateMetadata({
  params,
}: JourneyProps): Promise<Metadata> {
  const { locale, childId } = await params;
  return isLocale(locale)
    ? buildMetadata({ locale, path: `/journey/${childId}`, index: false })
    : {};
}

export default async function GameJourneyPage({ params }: JourneyProps) {
  const { locale, childId } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <Suspense fallback={<GateFallback />}>
      <JourneyContent locale={locale} childId={childId} />
    </Suspense>
  );
}

async function JourneyContent({
  locale,
  childId,
}: {
  locale: Locale;
  childId: string;
}) {
  const { child } = await requireOwnedChild(childId, locale);
  const session = await checkChildSession(child.id);
  // Same play gate as the island room: finished children rest first, and a
  // first entry of the day starts the play window here too.
  if (!session.canPlay) {
    redirect(`/${locale}/play/${childId}/cooldown`);
  }
  if (session.isNewSession) {
    await startChildSession(child.id);
  }
  return (
    <main>
      <JourneyMap
        locale={locale}
        childId={child.id}
        childName={child.name}
        timeLeftMs={session.timeLeftMs}
      />
    </main>
  );
}
