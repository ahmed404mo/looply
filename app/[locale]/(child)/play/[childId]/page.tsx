import GateFallback from "@/features/auth/components/GateFallback";
import LandscapeFrame from "@/features/explorer/components/LandscapeFrame";
import HubCard from "@/features/explorer/components/HubCard";
import SessionKickout from "@/features/explorer/components/SessionKickout";
import { ebookPath, explorerContent } from "@/features/explorer/content";
import { getPlayView } from "@/features/explorer/server/play.service";
import { isLocale, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { BookOpen, Gamepad2, PlayCircle } from "lucide-react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import {
  completeStory,
  consumeEnergy,
  markVideoWatched,
} from "@/features/explorer/server/actions";

type PlayProps = {
  params: Promise<{ locale: string; childId: string }>;
  searchParams: Promise<{ island?: string | string[] }>;
};

export async function generateMetadata({ params }: PlayProps): Promise<Metadata> {
  const { locale, childId } = await params;
  return isLocale(locale)
    ? buildMetadata({ locale, path: `/play/${childId}`, index: false })
    : {};
}

export default async function PlayPage({ params, searchParams }: PlayProps) {
  const { locale, childId } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <Suspense fallback={<GateFallback />}>
      <PlayContent
        locale={locale}
        childId={childId}
        searchParams={searchParams}
      />
    </Suspense>
  );
}

async function PlayContent({
  locale,
  childId,
  searchParams,
}: {
  locale: Locale;
  childId: string;
  searchParams: PlayProps["searchParams"];
}) {
  const { island: requestedIsland } = await searchParams;
  const view = await getPlayView(
    locale,
    childId,
    typeof requestedIsland === "string" ? requestedIsland : undefined,
  );
  if (view.blocked) {
    redirect(`/${locale}/play/${childId}/cooldown`);
  }
  const { child, currentIsland, progress, timeLeftMs } = view;
  const hub = explorerContent[locale].play;

  const videoAction = markVideoWatched.bind(null, childId, currentIsland);
  const storyAction = completeStory.bind(null, childId, currentIsland);
  const gameAction = consumeEnergy.bind(null, childId);

  const videoDone = Boolean(progress?.isVideoWatched);
  const storyDone = Boolean(progress?.isStoryCompleted);
  const hasEnergy = child.energy > 0;

  return (
    <LandscapeFrame locale={locale}>
    <main className="pb-16">
      <SessionKickout
        locale={locale}
        childId={childId}
        timeLeftMs={timeLeftMs}
        message={hub.kickout}
      />

      {/* Sticky balance bar */}
      <div className="sticky top-0 z-40 mx-auto w-full max-w-[1100px] px-3 pt-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-full bg-white/90 px-4 py-3 shadow-card backdrop-blur sm:px-6">
          <div className="min-w-0">
            <p
              className={`truncate text-[14px] font-extrabold text-[#30214F] sm:text-[16px] ${locale === "ar" ? "" : "tracking-tight"}`}
            >
              {view.islandName}
            </p>
            <p className="truncate text-[11px] font-semibold text-[#B45309]">
              {view.islandNickname}
            </p>
          </div>
          <div className="flex items-center gap-3 sm:gap-5">
            <span className="text-[13px] font-bold text-[#5B1FB0]">
              ⭐ {child.tokens}{" "}
              <span className="font-semibold text-[#B45309]">{hub.stars}</span>
            </span>
            <span className="text-[13px] font-bold text-[#5B1FB0]">
              ⚡ {child.energy}{" "}
              <span className="font-semibold text-[#B45309]">{hub.energy}</span>
            </span>
          </div>
        </div>
      </div>

      <section className="mx-auto w-full max-w-[1100px] px-4 pt-10 sm:px-6">
        <div className="text-center">
          <p
            className={`text-[11px] font-extrabold uppercase text-[#B45309] sm:text-[12px] ${locale === "ar" ? "" : "tracking-[0.2em]"}`}
          >
            {hub.eyebrow}
          </p>
          <h1
            className={`mt-2 text-[28px] font-extrabold text-[#30214F] sm:text-[38px] ${locale === "ar" ? "" : "tracking-tight"}`}
          >
            {hub.title}
          </h1>
          <p className="mt-3 text-[14px] leading-7 text-[#625575]">
            {child.name} — {hub.subtitle}
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <HubCard
            locale={locale}
            title={hub.video.title}
            text={hub.video.text}
            badge={videoDone ? hub.video.done : hub.video.cta}
            status={videoDone ? "done" : "active"}
            icon={<PlayCircle className="size-5" aria-hidden />}
            action={videoAction}
            href={ebookPath(locale, currentIsland)}
          />
          <HubCard
            locale={locale}
            title={hub.story.title}
            text={hub.story.text}
            badge={
              !videoDone
                ? hub.story.locked
                : storyDone
                  ? hub.story.done
                  : hub.story.cta
            }
            status={!videoDone ? "locked" : storyDone ? "done" : "active"}
            icon={<BookOpen className="size-5" aria-hidden />}
            action={storyAction}
          />
          <HubCard
            locale={locale}
            title={hub.game.title}
            text={hub.game.text}
            badge={
              !storyDone
                ? hub.game.locked
                : !hasEnergy
                  ? hub.game.noEnergy
                  : hub.game.cta
            }
            status={!storyDone || !hasEnergy ? "locked" : "active"}
            icon={<Gamepad2 className="size-5" aria-hidden />}
            action={gameAction}
          />
        </div>
      </section>
    </main>
    </LandscapeFrame>
  );
}
