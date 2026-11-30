import prisma from "@/lib/prisma";
import { authOptions } from "@/server/auth/options";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

const BOOKS = new Set(["adam", "omar", "tala"]);
const CHAPTERS = new Set(["home", "school", "club"]);

/** Records per-chapter reading progress for a child the parent owns. */
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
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
  return NextResponse.json({ ok: true });
}
