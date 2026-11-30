import type { EbookPage } from "@/features/explorer/ebooks";

/** One physical face of the book: the cover, a story page, or an end face. */
export type BookFace =
  | { type: "cover" | "end-pic" | "the-end" | "back-cover" | "blank" }
  | ({ type: "image-page" } & EbookPage);

/**
 * The two faces the quiz overlay offers for a question spread.
 *
 * config[0] is the cover, so the spread at flip-count k shows
 * config[2k - 1] on the left and config[2k] on the right; with the
 * zero-based spread index s = k - 1 those are config[2s + 1] (left) and
 * config[2s + 2] (right) — the same faces slideOf/isQuestion key on.
 * Reading config[2s] / config[2s + 1] instead showed the previous
 * spread's right page as the "left" option, put the question's left
 * option on the right card, and hid the right option entirely.
 */
export function quizFaces(
  config: readonly BookFace[],
  spread: number,
): { left: BookFace | undefined; right: BookFace | undefined } {
  return { left: config[spread * 2 + 1], right: config[spread * 2 + 2] };
}
