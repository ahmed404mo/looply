import GateFallback from "@/features/auth/components/GateFallback";
import ChooseIsland from "@/features/explorer/components/ChooseIsland";
import {
  checkChildSession,
  startChildSession,
} from "@/features/explorer/server/session.service";
import { isLocale, type Locale } from "@/lib/i18n";
import prisma from "@/lib/prisma";
import { buildMetadata } from "@/lib/seo";
import { requireOwnedChild } from "@/server/auth/guards";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

type ChildHomeProps = {
  params: Promise<{ locale: string; childId: string }>;
  searchParams: Promise<{ island?: string | string[] }>;
};

export async function generateMetadata({
  params,
}: ChildHomeProps): Promise<Metadata> {
  const { locale, childId } = await params;
  return isLocale(locale)
    ? buildMetadata({ locale, path: `/child/${childId}`, index: false })
    : {};
}

export default async function ChildHomePage({
  params,
  searchParams,
}: ChildHomeProps) {
  const { locale, childId } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <Suspense fallback={<GateFallback />}>
      <ChildHomeContent
        locale={locale}
        childId={childId}
        searchParams={searchParams}
      />
    </Suspense>
  );
}

async function ChildHomeContent({
  locale,
  childId,
  searchParams,
}: {
  locale: Locale;
  childId: string;
  searchParams: ChildHomeProps["searchParams"];
}) {
  const { child } = await requireOwnedChild(childId, locale);
  const { island } = await searchParams;
  const [session, progressRows] = await Promise.all([
    checkChildSession(child.id),
    prisma.islandProgress.findMany({ where: { childId: child.id } }),
  ]);
  // The play timer only exists if a session is actually started: this page
  // is the child's front door, so start the window here (the play hub did
  // it before, which is why the HUD always showed a full 20 minutes for
  // children who entered through their island home) and send finished
  // children to the rest screen.
  if (!session.canPlay) {
    redirect(`/${locale}/play/${childId}/cooldown`);
  }
  if (session.isNewSession) {
    await startChildSession(child.id);
  }
  const progressByIsland = Object.fromEntries(
    progressRows.map((row) => [
      row.islandName,
      {
        video: row.isVideoWatched,
        story: row.isStoryCompleted,
        game: row.isGameUnlocked,
      },
    ]),
  );

  return (
    <div>
      <ChooseIsland
        locale={locale}
        childId={child.id}
        initialIsland={typeof island === "string" ? island : undefined}
        childName={child.name}
        mapSeen={child.mapSeenAt !== null}
        tokens={child.tokens}
        energy={child.energy}
        timeLeftMs={session.timeLeftMs}
        progressByIsland={progressByIsland}
      />
    </div>
  );
}
