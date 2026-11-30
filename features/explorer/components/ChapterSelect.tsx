"use client";

/* eslint-disable @next/next/no-img-element -- exported book artwork is served from /public/ebooks */
import {
  chapterBook,
  type EbookChapter,
  type EbookData,
} from "@/features/explorer/ebooks";
import { preloadAudio } from "@/features/explorer/audio-cache";
import type { Locale } from "@/lib/i18n";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ArrowLeft, BookOpen, Check, Lock } from "lucide-react";

import "@/styles/chapter-select.css";

export type ChapterProgressInfo = { pagesRead: number; completed: boolean };

const COPY = {
  en: {
    back: "Back",
    chapters: "chapters",
    choose: "Choose a chapter to read",
    chapter: "Chapter",
    pages: "pages",
    done: "Done",
    start: "Start",
    continue: "Continue",
    readAgain: "Read again",
    lockedHint: "Finish the chapter before to unlock",
  },
  ar: {
    back: "رجوع",
    chapters: "فصول",
    choose: "اختار فصل وابدأ القراءة",
    chapter: "الفصل",
    pages: "صفحة",
    done: "خلص",
    start: "ابدأ",
    continue: "كمّل",
    readAgain: "اقرأ تاني",
    lockedHint: "خلّص الفصل اللي قبله عشان يتفتح",
  },
} as const;

const AR_NUM = ["١", "٢", "٣"];

export default function ChapterSelect({
  book,
  chapters,
  locale,
  childId,
  progress,
}: {
  book: EbookData;
  chapters: EbookChapter[];
  locale: Locale;
  childId?: string;
  progress: Record<string, ChapterProgressInfo>;
}) {
  const router = useRouter();
  const t = COPY[locale];
  const child = childId ? `?child=${encodeURIComponent(childId)}` : "";

  const pageCount = (ch: EbookChapter) =>
    book.storyPages.filter(
      (p) => p.slide >= ch.slides[0] && p.slide <= ch.slides[1],
    ).length;

  // Warm the shared audio cache before the reader opens, so narration
  // starts instantly on the first page turn: the first open chapter warms
  // while this screen idles, and any chapter warms the moment its card is
  // touched or hovered.
  const warmChapter = (ch: EbookChapter) => {
    const scoped = chapterBook(book, ch);
    const srcs = new Set<string>();
    Object.values(scoped.narration).forEach((n) => n?.src && srcs.add(n.src));
    Object.values(scoped.questionAudio ?? {}).forEach(
      (src) => src && srcs.add(src),
    );
    Object.values(scoped.sfx).forEach((src) => src && srcs.add(src));
    preloadAudio(srcs);
  };

  useEffect(() => {
    const firstOpen = chapters.find((ch, i) => {
      const prev = chapters[i - 1];
      return !(!!childId && !!prev && !progress[prev.key]?.completed);
    });
    if (!firstOpen) return;
    const idle =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(() => warmChapter(firstOpen))
        : window.setTimeout(() => warmChapter(firstOpen), 600);
    return () => {
      if (typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idle as number);
      } else {
        window.clearTimeout(idle as number);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section
      className="chsel"
      style={{ backgroundImage: `url(${book.background})` }}
    >
      <button
        type="button"
        className="chsel-back"
        onClick={() => {
          // Deterministic exit: the reader pushes this picker, so a
          // history back would land straight back inside the book and
          // trap the reader in a loop. Go to the child's island home.
          if (childId) router.push(`/${locale}/child/${childId}`);
          else if (window.history.length > 1) router.back();
          else router.push(`/${locale}/dashboard`);
        }}
      >
        <ArrowLeft size={18} aria-hidden />
        <span>{t.back}</span>
      </button>

      <header className="chsel-head">
        <img className="chsel-cover" src={book.cover} alt={book.title} />
        <h1>{book.title}</h1>
        <p>
          {chapters.length} {t.chapters} · {t.choose}
        </p>
      </header>

      <div className="chsel-grid" role="list">
        {chapters.map((ch, i) => {
          const pg = progress[ch.key];
          const total = pageCount(ch);
          const prev = i > 0 ? chapters[i - 1] : null;
          const locked =
            !!childId && !!prev && !progress[prev.key]?.completed;
          const read = Math.min(pg?.pagesRead ?? 0, total);
          const state = pg?.completed
            ? t.readAgain
            : read > 0
              ? t.continue
              : t.start;
          const num = locale === "ar" ? AR_NUM[i] : String(i + 1);

          const inner = (
            <>
              <div className="chsel-thumb">
                <img src={ch.cover} alt="" />
                {pg?.completed ? (
                  <span className="chsel-flag done" aria-label={t.done}>
                    <Check size={16} strokeWidth={3} aria-hidden />
                  </span>
                ) : null}
                {locked ? (
                  <span className="chsel-flag lock" aria-hidden>
                    <Lock size={18} strokeWidth={2.5} />
                  </span>
                ) : null}
              </div>
              <div className="chsel-meta">
                <span className="chsel-kick">
                  {t.chapter} {num}
                </span>
                <strong>{ch.title[locale]}</strong>
                <span className="chsel-prog">
                  {locked
                    ? t.lockedHint
                    : pg?.completed
                      ? `${t.done} ✓`
                      : `${read}/${total} ${t.pages}`}
                </span>
                <span className={`chsel-go${locked ? " off" : ""}`}>
                  {locked ? (
                    <Lock size={15} aria-hidden />
                  ) : (
                    <BookOpen size={15} aria-hidden />
                  )}
                  {locked ? t.lockedHint : state}
                </span>
              </div>
            </>
          );

          return locked ? (
            <div key={ch.key} role="listitem" className="chsel-card locked">
              {inner}
            </div>
          ) : (
            <Link
              key={ch.key}
              role="listitem"
              className="chsel-card"
              href={`/${locale}/book/${book.key}/${ch.key}${child}`}
              onPointerEnter={() => warmChapter(ch)}
              onPointerDown={() => warmChapter(ch)}
            >
              {inner}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
