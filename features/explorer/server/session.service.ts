import "server-only";

import prisma from "@/lib/prisma";
import { DAILY_PLAY_MINUTES, REST_HOURS } from "../constants";
import type { ChildSessionCheck } from "../types";

/** One gentle play window per UTC day, followed by a full day of rest. */
export const DAILY_PLAY_LIMIT_MS = DAILY_PLAY_MINUTES * 60 * 1000;
export const COOLDOWN_MS = REST_HOURS * 60 * 60 * 1000;

/**
 * All comparisons are UTC so the rule is the same for every timezone.
 * `endTime: null` means the window is still open; the page closes it before
 * starting the next one.
 */
export async function checkChildSession(
  childId: string,
): Promise<ChildSessionCheck> {
  const now = new Date();
  const utcMidnight = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );

  const sessions = await prisma.playSession.findMany({
    where: { childId, startTime: { gte: utcMidnight } },
    orderBy: { startTime: "asc" },
  });

  const active = sessions.find((session) => session.endTime === null);
  const usedMs = sessions.reduce((total, session) => {
    const end = (session.endTime ?? now).getTime();
    return total + Math.max(0, end - session.startTime.getTime());
  }, 0);
  const remaining = Math.max(0, DAILY_PLAY_LIMIT_MS - usedMs);

  if (remaining === 0) {
    return {
      canPlay: false,
      isNewSession: false,
      timeLeftMs: Math.max(0, utcMidnight.getTime() + COOLDOWN_MS - now.getTime()),
    };
  }

  return { canPlay: true, isNewSession: !active, timeLeftMs: remaining };
}

/**
 * Close any open window before opening a fresh one. The whole close+create runs
 * in one transaction after locking the child row, so two concurrent visits for
 * the same child cannot both leave an open PlaySession behind.
 */
export async function startChildSession(childId: string) {
  const now = new Date();
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Child" WHERE id = ${childId} FOR UPDATE`;
    // Close any open window at its honest end: a window left open since a
    // previous day ended when its daily limit ran out, not "now" — closing
    // it at now would store days of phantom play time.
    const open = await tx.playSession.findMany({
      where: { childId, endTime: null },
      select: { id: true, startTime: true },
    });
    for (const stale of open) {
      const honestEnd = stale.startTime.getTime() + DAILY_PLAY_LIMIT_MS;
      await tx.playSession.update({
        where: { id: stale.id },
        data: { endTime: new Date(Math.min(now.getTime(), honestEnd)) },
      });
    }
    return tx.playSession.create({
      data: { childId, startTime: now },
    });
  });
}
