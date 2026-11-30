import InteractiveBook from "@/features/explorer/components/InteractiveBook";
import { EBOOKS, type EbookKey } from "@/features/explorer/ebooks";
import { isLocale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type BookPageProps = {
  params: Promise<{ locale: string; bookKey: string }>;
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

export default async function BookPage({ params }: BookPageProps) {
  const { locale, bookKey } = await params;
  const book = getBook(bookKey);
  if (!isLocale(locale) || !book) notFound();

  return <InteractiveBook book={book} locale={locale} />;
}
