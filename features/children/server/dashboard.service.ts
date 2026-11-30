import "server-only";

import prisma from "@/lib/prisma";
import type { Locale } from "@/lib/i18n";
import { DAILY_PLAY_MINUTES } from "@/features/explorer/constants";
import { requireSession } from "@/server/auth/guards";

/**
 * Parent dashboard data: ownership filter, real play activity and wallet
 * totals in one place. Every number shown by the dashboard is derived here
 * from the parent's own children — no demo values ever reach the page.
 */

type PlayRow = { startTime: Date; endTime: Date | null };
type ProgressRow = {
  islandName: string;
  isVideoWatched: boolean;
  isStoryCompleted: boolean;
  isGameUnlocked: boolean;
};

const DAY_MS = 86_400_000;
const WEEK_LABELS: Record<Locale, readonly string[]> = {
  en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  ar: ["اتنين", "تلات", "أربع", "خميس", "جمعة", "سبت", "حد"],
};
const SKILL_COLORS = ["#7B2FE0", "#27846D", "#C97725"] as const;

function minutesPlayed(session: PlayRow) {
  if (!session.endTime) return 0;
  const diff = session.endTime.getTime() - session.startTime.getTime();
  if (diff <= 0) return 0;
  // One play window is a single sitting of at most the daily limit.
  // Sessions close lazily — when the child's next visit starts — so a
  // forgotten open window can span days on paper. Never let it count as
  // more than one sitting, or a stale window floods "today" with weeks
  // of phantom minutes (and stretches the week chart off the page).
  return Math.min(DAILY_PLAY_MINUTES, Math.round(diff / 60_000));
}

function utcDay(value: Date) {
  return Math.floor(
    Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()) /
      DAY_MS,
  );
}

function dayStreak(sessions: PlayRow[], now: Date) {
  const days = [
    ...new Set(
      sessions
        .filter((session) => session.endTime)
        .map((session) => utcDay(session.startTime)),
    ),
  ].sort((a, b) => b - a);

  if (days.length === 0) return 0;
  const today = utcDay(now);
  let expected = days[0] === today ? today : today - 1;
  let streak = 0;

  for (const day of days) {
    if (day === expected) {
      streak += 1;
      expected -= 1;
    } else if (day < expected) {
      break;
    }
  }
  return streak;
}

function weekMinutes(sessions: PlayRow[], now: Date, locale: Locale) {
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));

  return WEEK_LABELS[locale].map((label, index) => {
    const from = new Date(monday);
    from.setDate(from.getDate() + index);
    const to = new Date(from);
    to.setDate(to.getDate() + 1);

    const minutes = sessions
      .filter(
        (session) =>
          session.endTime &&
          session.startTime >= from &&
          session.startTime < to,
      )
      .reduce((sum, session) => sum + minutesPlayed(session), 0);

    return { label, minutes };
  });
}

function skillProgress(progress: ProgressRow[]) {
  return progress.map((island, index) => {
    const steps = [
      island.isVideoWatched,
      island.isStoryCompleted,
      island.isGameUnlocked,
    ];
    return {
      name: island.islandName,
      percent: Math.round((steps.filter(Boolean).length / steps.length) * 100),
      steps,
      color: SKILL_COLORS[index % SKILL_COLORS.length],
    };
  });
}

export async function getDashboardData(locale: Locale) {
  const session = await requireSession(locale);
  const now = new Date();

  const rows = await prisma.child.findMany({
    where: { parentId: session.user.id },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      path: true,
      conditions: true,
      tokens: true,
      energy: true,
      createdAt: true,
      islandProgress: {
        select: {
          islandName: true,
          isVideoWatched: true,
          isStoryCompleted: true,
          isGameUnlocked: true,
        },
      },
      playSessions: { select: { startTime: true, endTime: true } },
      chapterProgress: { select: { completed: true } },
    },
  });

  const children = rows.map((child) => {
    const minutesThisWeek = child.playSessions
      .filter(
        (play) =>
          play.endTime &&
          play.startTime >= new Date(now.getTime() - 7 * DAY_MS),
      )
      .reduce((sum, play) => sum + minutesPlayed(play), 0);

    const minutesToday = child.playSessions
      .filter(
        (play) => play.endTime && utcDay(play.startTime) === utcDay(now),
      )
      .reduce((sum, play) => sum + minutesPlayed(play), 0);

    return {
      id: child.id,
      name: child.name,
      path: child.path,
      conditions: child.conditions,
      tokens: child.tokens,
      energy: child.energy,
      createdAt: child.createdAt,
      lessons: child.islandProgress.filter(
        (island) =>
          island.isVideoWatched ||
          island.isStoryCompleted ||
          island.isGameUnlocked,
      ).length,
      minutesThisWeek,
      minutesToday,
      // Finished story chapters, so reading counts on the parent dashboard too.
      storiesRead: child.chapterProgress.filter((chapter) => chapter.completed)
        .length,
      streak: dayStreak(child.playSessions, now),
      week: weekMinutes(child.playSessions, now, locale),
      skills: skillProgress(child.islandProgress),
    };
  });

  return {
    userName: session.user.name ?? "",
    isAdmin: session.user.role === "ADMIN",
    children,
    totals: {
      children: children.length,
      stars: children.reduce((sum, child) => sum + child.tokens, 0),
      energy: children.reduce((sum, child) => sum + child.energy, 0),
      lessons: children.reduce((sum, child) => sum + child.lessons, 0),
      minutes: children.reduce((sum, child) => sum + child.minutesThisWeek, 0),
      storiesRead: children.reduce((sum, child) => sum + child.storiesRead, 0),
      minutesToday: children.reduce((sum, child) => sum + child.minutesToday, 0),
      streak: Math.max(0, ...children.map((child) => child.streak)),
    },
  };
}
