import { describe, expect, it } from "vitest";
import { ebookPath } from "@/features/explorer/content";
import {
  chapterBook,
  EBOOK_CHAPTERS,
  EBOOK_KEYS,
  EBOOKS,
  type EbookData,
  type EbookKey,
} from "@/features/explorer/ebooks";

describe("native interactive e-books", () => {
  it("maps each island to its exported book", () => {
    expect(EBOOK_KEYS).toEqual({
      ADHD: "adam",
      Autism: "omar",
      "Down syndrome": "tala",
    });
    expect(ebookPath("ar", "Autism")).toBe("/ar/book/omar");
    expect(ebookPath("en", "ADHD")).toBe("/en/book/adam");
  });

  it("keeps the original reading order — lesson before its question", () => {
    // In Omar's and Tala's school chapters the exported books place the
    // teaching spread BEFORE the question that tests it, even though its
    // slide number is higher (omar 18 before 15, tala 14 before 11, ...).
    // Sorting faces by slide number once broke the stories; pin the order.
    const order = (key: "omar" | "tala") =>
      EBOOKS[key].storyPages.map((page) => page.slide);
    expect(order("omar")).toEqual([
      1, 1, 2, 2, 5, 5, 6, 6, 9, 9, 10, 10, 13, 13, 14, 14, 18, 18, 15, 15,
      22, 22, 19, 19, 23, 23, 24, 24, 25, 25, 28, 28, 29, 29, 32, 32, 33, 33,
    ]);
    expect(order("tala")).toEqual([
      1, 1, 2, 2, 5, 5, 6, 6, 9, 9, 10, 10, 14, 14, 11, 11, 18, 18, 15, 15,
      22, 22, 19, 19, 23, 23, 24, 24, 25, 25, 28, 28, 29, 29, 32, 32, 33, 33,
      37, 37,
    ]);
  });

  it("keeps every quiz aligned with its story pages", () => {
    for (const book of Object.values(EBOOKS) as EbookData[]) {
      expect(book.storyPages.length).toBeGreaterThan(20);
      for (const slide of Object.keys(book.quizCorrect)) {
        expect(book.quizAnswer[slide]).toBeDefined();
        expect(book.quizWrong[slide]).toBeDefined();
      }
    }
  });
});

describe("spread triggers (narration / quiz) resolve to the visible spread", () => {
  // Regression: the reader once read config[spread * 2] for a spread's
  // left face, but config[0] is the cover — every trigger landed one
  // spread late and the first spread's narration never played. The
  // export keys narration and quizzes by the spread's LEFT page, which
  // is config[spread * 2 + 1]. These checks pin that mapping at the data
  // level: every narration key must be the left face of some spread.
  for (const key of Object.keys(EBOOKS) as EbookKey[]) {
    for (const ch of EBOOK_CHAPTERS[key]) {
      it(`${key}/${ch.key}: narration keys sit on spread left faces`, () => {
        const book = chapterBook(EBOOKS[key], ch);
        // The reader's face list is [cover, ...storyPages, end faces], so
        // a spread's left face (config[spread * 2 + 1]) is exactly
        // storyPages[spread * 2]. Narration must be keyed by those slides.
        const leftSlides = new Set<number>();
        for (let i = 0; i < book.storyPages.length; i += 2) {
          leftSlides.add(book.storyPages[i].slide);
        }
        for (const slideKey of Object.keys(book.narration)) {
          expect(leftSlides.has(Number(slideKey))).toBe(true);
        }
        expect(book.storyPages.length).toBeGreaterThan(0);
      });
    }
  }
});
