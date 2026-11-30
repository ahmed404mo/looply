import { describe, expect, it } from "vitest";
import { ebookPath } from "@/features/explorer/content";
import { EBOOK_KEYS, EBOOKS, type EbookData } from "@/features/explorer/ebooks";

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
