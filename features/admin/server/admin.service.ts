import "server-only";

import { DAILY_PLAY_MINUTES } from "@/features/explorer/constants";

import type { Locale } from "@/lib/i18n";
import prisma from "@/lib/prisma";
import { requireSession } from "@/server/auth/guards";

/** Read-only overview for the admin group. The layout owns the role gate. */
export async function getAdminOverview(locale: Locale, query = "", withKids = false) {
  const session = await requireSession(locale, ["ADMIN"]);
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 86_400_000);
  const fourteenDaysAgo = new Date(now.getTime() - 14 * 86_400_000);

  const [
    userCount,
    familyCount,
    childCount,
    sessions,
    stories,
    newSignups,
    previousSignups,
    signupDates,
    pathGroups,
    users,
    children,
    admins,
    disabledCount,
    noKidsCount,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "PARENT" } }),
    prisma.child.count(),
    prisma.playSession.findMany({
      select: { startTime: true, endTime: true },
    }),
    prisma.islandProgress.count({ where: { isStoryCompleted: true } }),
    prisma.user.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
    prisma.user.count({
      where: { createdAt: { gte: fourteenDaysAgo, lt: sevenDaysAgo } },
    }),
    prisma.user.findMany({ select: { createdAt: true } }),
    prisma.child.groupBy({ by: ["path"], _count: { _all: true } }),
    prisma.user.findMany({
      where: {
        ...(query
          ? {
              OR: [
                { name: { contains: query, mode: "insensitive" as const } },
                { email: { contains: query, mode: "insensitive" as const } },
              ],
            }
          : {}),
        // "With explorers" filter: only parents who have at least one child,
        // sorted by explorer count so the biggest families come first.
        ...(withKids ? { children: { some: {} } } : {}),
      },
      orderBy: withKids
        ? { children: { _count: "desc" as const } }
        : { createdAt: "desc" as const },
      take: 20,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        disabledAt: true,
        createdAt: true,
        _count: { select: { children: true } },
      },
    }),
    prisma.child.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        name: true,
        path: true,
        tokens: true,
        energy: true,
        createdAt: true,
        parent: { select: { name: true } },
      },
    }),
    prisma.user.findMany({
      where: { role: "ADMIN" },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, email: true, createdAt: true },
    }),
    prisma.user.count({ where: { disabledAt: { not: null } } }),
    prisma.user.count({ where: { role: "PARENT", children: { none: {} } } }),
  ]);

  const completed = sessions.filter((item) => item.endTime);
  const totalMinutes = completed.reduce((sum, item) => {
    const diff = (item.endTime as Date).getTime() - item.startTime.getTime();
    // Same rule as the parent dashboard: one sitting never counts for
    // more than the daily limit, however long its window stayed open.
    return sum + (diff > 0 ? Math.min(DAILY_PLAY_MINUTES, Math.round(diff / 60_000)) : 0);
  }, 0);

  const weeklySignups = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"].map(
    (label, index) => {
      const from = new Date(sevenDaysAgo);
      from.setDate(from.getDate() + index);
      const to = new Date(from);
      to.setDate(to.getDate() + 1);
      return {
        label,
        value: signupDates.filter(
          (row) => row.createdAt >= from && row.createdAt < to,
        ).length,
      };
    },
  );

  const normal = pathGroups.find((row) => row.path === "NORMAL")?._count._all ?? 0;
  const special =
    pathGroups.find((row) => row.path === "SPECIAL_NEEDS")?._count._all ?? 0;

  return {
    userName: session.user.name ?? "",
    stats: {
      users: userCount,
      families: familyCount,
      explorers: childCount,
      playSessions: sessions.length,
      stories,
      newSignups,
      previousSignups,
      disabled: disabledCount,
      noKids: noKidsCount,
      avgMinutes: completed.length
        ? Math.round(totalMinutes / completed.length)
        : 0,
    },
    weeklySignups,
    paths: { normal, special },
    users,
    children,
    admins,
  };
}

/** One family's full picture for the admin detail page. */
export async function getAdminFamily(locale: Locale, userId: string) {
  await requireSession(locale, ["ADMIN"]);
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      disabledAt: true,
      createdAt: true,
      children: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          name: true,
          path: true,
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
          chapterProgress: { select: { completed: true } },
          playSessions: { select: { startTime: true, endTime: true } },
        },
      },
    },
  });
  if (!user) return null;

  // Totals behind the delete-family confirm step: exactly what the cascade
  // removes when the family goes.
  const totals = user.children.reduce(
    (sum, child) => ({
      islands: sum.islands + child.islandProgress.length,
      sessions: sum.sessions + child.playSessions.length,
      chapters: sum.chapters + child.chapterProgress.length,
    }),
    { islands: 0, sessions: 0, chapters: 0 },
  );

  const children = user.children.map((child) => {
    const minutes = child.playSessions
      .filter((session) => session.endTime)
      .reduce((sum, session) => {
        const diff =
          (session.endTime as Date).getTime() - session.startTime.getTime();
        return (
          sum +
          (diff > 0
            ? Math.min(DAILY_PLAY_MINUTES, Math.round(diff / 60_000))
            : 0)
        );
      }, 0);
    return {
      id: child.id,
      name: child.name,
      path: child.path,
      tokens: child.tokens,
      energy: child.energy,
      createdAt: child.createdAt,
      minutes,
      sessions: child.playSessions.length,
      storiesRead: child.chapterProgress.filter((c) => c.completed).length,
      islands: child.islandProgress,
    };
  });

  return { user, children, totals };
}
