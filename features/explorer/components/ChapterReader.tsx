"use client";

import InteractiveBook from "@/features/explorer/components/InteractiveBook";
import {
  EBOOK_CHAPTERS,
  type EbookChapter,
  type EbookData,
  type EbookKey,
} from "@/features/explorer/ebooks";
import type { Locale } from "@/lib/i18n";
import { useCallback, useMemo, useRef } from "react";

const COPY = {
  en: { next: "Next chapter", all: "All chapters", finished: "Story complete!" },
  ar: { next: "الفصل اللي بعده", all: "كل الفصول", finished: "خلّصت القصة!" },
} as const;

/** Reads one chapter and reports page progress for the active child. */
export default function ChapterReader({
  book,
  bookKey,
  chapter,
  locale,
  childId,
}: {
  book: EbookData;
  bookKey: EbookKey;
  chapter: EbookChapter;
  locale: Locale;
  childId?: string;
}) {
  const t = COPY[locale];
  const child = childId ? `?child=${encodeURIComponent(childId)}` : "";
  const pickerHref = `/${locale}/book/${bookKey}${child}`;

  const chapters = EBOOK_CHAPTERS[bookKey];
  const idx = chapters.findIndex((c) => c.key === chapter.key);
  const next = idx >= 0 && idx + 1 < chapters.length ? chapters[idx + 1] : null;
  const isLast = !next;

  const finish = useMemo(
    () => ({
      href: next
        ? `/${locale}/book/${bookKey}/${next.key}${child}`
        : pickerHref,
      label: next ? `${t.next}: ${next.title[locale]}` : `${t.finished} ${t.all}`,
    }),
    [next, locale, bookKey, child, pickerHref, t],
  );

  const lastSent = useRef(0);
  const post = useCallback(
    (pagesRead: number, completed: boolean) => {
      if (!childId) return;
      fetch("/api/child-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          childId,
          bookKey,
          chapterKey: chapter.key,
          pagesRead,
          completed,
        }),
        keepalive: true,
      }).catch(() => {});
    },
    [childId, bookKey, chapter.key],
  );

  const onProgress = useCallback(
    (sheet: number, numSheets: number) => {
      const done = sheet >= numSheets;
      // Throttle mid-chapter posts; the completion post always goes out.
      if (!done && sheet - lastSent.current < 2) return;
      lastSent.current = sheet;
      post(sheet, done);
    },
    [post],
  );

  return (
    <InteractiveBook
      book={book}
      locale={locale}
      backHref={pickerHref}
      finish={finish}
      onProgress={onProgress}
    />
  );
}
