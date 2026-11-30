import "server-only";

import type { IslandName } from "@/features/explorer/content";
import prisma from "@/lib/prisma";

export class LockedStoryError extends Error {
  override name = "LockedStoryError";
}

export class NoEnergyError extends Error {
  override name = "NoEnergyError";
}

export async function markVideoWatched(childId: string, islandName: IslandName) {
  return prisma.islandProgress.upsert({
    where: { childId_islandName: { childId, islandName } },
    create: { childId, islandName, isVideoWatched: true },
    update: { isVideoWatched: true },
  });
}

/**
 * The reward is claimed by a single conditional UPDATE, not by a read followed
 * by a write. Two concurrent calls race on `isStoryCompleted: false`; only the
 * one that flips it to true awards the stars, so a story cannot be farmed.
 */
export async function completeStory(childId: string, islandName: IslandName) {
  return prisma.$transaction(async (tx) => {
    const claimed = await tx.islandProgress.updateMany({
      where: {
        childId,
        islandName,
        isVideoWatched: true,
        isStoryCompleted: false,
      },
      data: { isStoryCompleted: true, isGameUnlocked: true },
    });

    if (claimed.count === 0) {
      const progress = await tx.islandProgress.findUnique({
        where: { childId_islandName: { childId, islandName } },
      });
      // No watched video means the story is genuinely locked. Already-completed
      // means this is a replay: succeed without awarding twice.
      if (!progress?.isVideoWatched) throw new LockedStoryError();
      return { rewarded: false };
    }

    await tx.child.update({
      where: { id: childId },
      data: { tokens: { increment: 10 } },
    });
    return { rewarded: true };
  });
}

/** Conditional UPDATE keeps the decrement atomic under concurrent requests. */
export async function consumeEnergy(childId: string) {
  const updated = await prisma.child.updateMany({
    where: { id: childId, energy: { gt: 0 } },
    data: { energy: { decrement: 1 } },
  });
  if (updated.count === 0) throw new NoEnergyError();
  return updated;
}
