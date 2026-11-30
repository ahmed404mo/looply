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
