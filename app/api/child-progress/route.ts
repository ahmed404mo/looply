import type { IslandName } from "@/features/explorer/content";
import {
  completeStory,
  LockedStoryError,
} from "@/features/explorer/server/service";
import prisma from "@/lib/prisma";
import { authOptions } from "@/server/auth/options";
import { validateSessionUser } from "@/server/auth/guards";
import { checkRateLimit } from "@/server/auth/rate-limit";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

const BOOKS = new Set(["adam", "omar", "tala"]);
const CHAPTERS = new Set(["home", "school", "club"]);

/** Records per-chapter reading progress for a child the parent owns. */
export async function POST(req: Request) {
  const session = await validateSessionUser(
    await getServerSession(authOptions),
  );
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  // Write-amplification guard: generous for real play, stops runaway loops.
  if (!checkRateLimit(`child-progress:${session.user.id}`, 120, 60 * 1000)) {
    return NextResponse.json({ error: "slow down" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }
  const { childId, bookKey, chapterKey, pagesRead, completed } =
    (body ?? {}) as Record<string, unknown>;
  if (
    typeof childId !== "string" ||
    typeof bookKey !== "string" ||
    typeof chapterKey !== "string" ||
    !BOOKS.has(bookKey) ||
    !CHAPTERS.has(chapterKey)
  ) {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  const child = await prisma.child.findFirst({
    where: { id: childId, parentId: session.user.id },
    select: { id: true },
  });
  if (!child) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const read =
    typeof pagesRead === "number" && Number.isFinite(pagesRead)
      ? Math.max(0, Math.floor(pagesRead))
      : 0;

  const existing = await prisma.chapterProgress.findUnique({
    where: {
      childId_bookKey_chapterKey: { childId, bookKey, chapterKey },
    },
  });
  // Progress only ever moves forward; re-reading never shrinks it.
  const best = Math.max(read, existing?.pagesRead ?? 0);
  await prisma.chapterProgress.upsert({
    where: {
      childId_bookKey_chapterKey: { childId, bookKey, chapterKey },
    },
    create: {
      childId,
      bookKey,
      chapterKey,
      pagesRead: best,
      completed: completed === true,
    },
    update: {
      pagesRead: best,
      ...(completed === true ? { completed: true } : {}),
    },
  });
  // Island order (video -> story -> game): finishing every chapter of an
  // island's book claims the story step. The claim itself enforces the
  // order — it only lands once the island video was watched; if the book
  // was finished first, the island-progress route claims it after the
  // video instead. Either way the stars are awarded exactly once.
  if (completed === true) {
    const finished = await prisma.chapterProgress.count({
      where: { childId, bookKey, completed: true },
    });
    if (finished >= CHAPTERS.size) {
      const islandName = (
        {
          adam: "ADHD",
          omar: "Autism",
          tala: "Down syndrome",
        } as Record<string, IslandName>
      )[bookKey];
      if (islandName) {
        try {
          await completeStory(childId, islandName);
        } catch (error) {
          if (!(error instanceof LockedStoryError)) throw error;
        }
      }
    }
  }
  return NextResponse.json({ ok: true });
}
