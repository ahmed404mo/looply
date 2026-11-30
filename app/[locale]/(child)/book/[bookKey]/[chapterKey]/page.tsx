import ChapterReader from "@/features/explorer/components/ChapterReader";
import LandscapeFrame from "@/features/explorer/components/LandscapeFrame";
import {
  EBOOKS,
  chapterBook,
  getChapter,
  type EbookKey,
} from "@/features/explorer/ebooks";
import { isLocale } from "@/lib/i18n";
import prisma from "@/lib/prisma";
import { authOptions } from "@/server/auth/options";
import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";

type ChapterPageProps = {
  params: Promise<{ locale: string; bookKey: string; chapterKey: string }>;
  searchParams: Promise<{ child?: string | string[] }>;
};

export default async function BookChapterPage({
  params,
  searchParams,
}: ChapterPageProps) {
  const { locale, bookKey, chapterKey } = await params;
  const { child } = await searchParams;
  if (!isLocale(locale) || !Object.hasOwn(EBOOKS, bookKey)) notFound();
  const book = EBOOKS[bookKey as EbookKey];
  const chapter = getChapter(book.key, chapterKey);
  if (!chapter) notFound();

  let childId: string | undefined;
  if (typeof child === "string" && child) {
    const session = await getServerSession(authOptions);
    if (session?.user?.id) {
      const owned = await prisma.child.findFirst({
        where: { id: child, parentId: session.user.id },
        select: { id: true },
      });
      if (owned) childId = owned.id;
    }
  }

  return (
    <LandscapeFrame locale={locale}>
      <ChapterReader
        book={chapterBook(book, chapter)}
        bookKey={book.key}
        chapter={chapter}
        locale={locale}
        childId={childId}
      />
    </LandscapeFrame>
  );
}
