import { EBOOK_KEYS } from "@/features/explorer/ebooks";
import {
  completeStory,
  LockedStoryError,
  markVideoWatched,
} from "@/features/explorer/server/service";
import { ISLAND_NAMES, type IslandName } from "@/features/explorer/content";
import prisma from "@/lib/prisma";
import { authOptions } from "@/server/auth/options";
import { validateSessionUser } from "@/server/auth/guards";
import { checkRateLimit } from "@/server/auth/rate-limit";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

const CHAPTER_COUNT = 3;

/**
 * Records that a child finished an island's intro video in the island room.
 * Watching the video is step one of the island order (video -> story ->
 * game): it unlocks the story tile. If the child already finished every
 * chapter of the island's book earlier, the story step is claimed here too,
 * which unlocks the game and awards the story stars exactly once.
 */
export async function POST(req: Request) {
  const session = await validateSessionUser(
    await getServerSession(authOptions),
  );
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  // Write-amplification guard: generous for real play, stops runaway loops.
  if (!checkRateLimit(`island-progress:${session.user.id}`, 120, 60 * 1000)) {
    return NextResponse.json({ error: "slow down" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }
  const { childId, islandName } = (body ?? {}) as Record<string, unknown>;
  if (
    typeof childId !== "string" ||
    typeof islandName !== "string" ||
    !(ISLAND_NAMES as readonly string[]).includes(islandName)
  ) {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  const island = islandName as IslandName;

  const child = await prisma.child.findFirst({
    where: { id: childId, parentId: session.user.id },
    select: { id: true },
  });
  if (!child) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  await markVideoWatched(childId, island);

  const finishedChapters = await prisma.chapterProgress.count({
    where: { childId, bookKey: EBOOK_KEYS[island], completed: true },
  });
  if (finishedChapters >= CHAPTER_COUNT) {
    try {
      await completeStory(childId, island);
    } catch (error) {
      if (!(error instanceof LockedStoryError)) throw error;
    }
  }

  const progress = await prisma.islandProgress.findUnique({
    where: { childId_islandName: { childId, islandName: island } },
  });
  return NextResponse.json({
    video: Boolean(progress?.isVideoWatched),
    story: Boolean(progress?.isStoryCompleted),
    game: Boolean(progress?.isGameUnlocked),
  });
}
