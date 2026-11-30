import LandscapeFrame from "@/features/explorer/components/LandscapeFrame";
import ChapterSelect, {
  type ChapterProgressInfo,
} from "@/features/explorer/components/ChapterSelect";
import {
  EBOOK_CHAPTERS,
  EBOOKS,
  type EbookKey,
} from "@/features/explorer/ebooks";
import { isLocale } from "@/lib/i18n";
import prisma from "@/lib/prisma";
import { buildMetadata } from "@/lib/seo";
import { authOptions } from "@/server/auth/options";
import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";

type BookPageProps = {
  params: Promise<{ locale: string; bookKey: string }>;
  searchParams: Promise<{ child?: string | string[] }>;
};

function getBook(bookKey: string) {
  return Object.hasOwn(EBOOKS, bookKey)
    ? EBOOKS[bookKey as EbookKey]
    : undefined;
}

export async function generateMetadata({
  params,
}: BookPageProps): Promise<Metadata> {
  const { locale, bookKey } = await params;
  const book = getBook(bookKey);
  if (!isLocale(locale) || !book) return {};
  return buildMetadata({
    locale,
    path: `/book/${book.key}`,
    title: book.title,
    index: false,
  });
}

export default async function BookPage({ params, searchParams }: BookPageProps) {
  const { locale, bookKey } = await params;
  const { child } = await searchParams;
  const book = getBook(bookKey);
  if (!isLocale(locale) || !book) notFound();

  // Chapter progress only counts when the child is known AND owned by the
  // signed-in parent; anything else reads as a guest with no locks.
  let childId: string | undefined;
  let progress: Record<string, ChapterProgressInfo> = {};
  if (typeof child === "string" && child) {
    const session = await getServerSession(authOptions);
    if (session?.user?.id) {
      const owned = await prisma.child.findFirst({
        where: { id: child, parentId: session.user.id },
        select: { id: true },
      });
      if (owned) {
        childId = owned.id;
        const rows = await prisma.chapterProgress.findMany({
          where: { childId: owned.id, bookKey: book.key },
        });
        progress = Object.fromEntries(
          rows.map((r) => [
            r.chapterKey,
            { pagesRead: r.pagesRead, completed: r.completed },
          ]),
        );
      }
    }
  }

  return (
    <LandscapeFrame locale={locale}>
      <ChapterSelect
        book={book}
        chapters={EBOOK_CHAPTERS[book.key]}
        locale={locale}
        childId={childId}
        progress={progress}
      />
    </LandscapeFrame>
  );
}
