import { describe, expect, it } from "vitest";
import { quizFaces, type BookFace } from "@/features/explorer/book-faces";
import {
  chapterBook,
  getChapter,
  EBOOKS,
  type EbookKey,
} from "@/features/explorer/ebooks";

/**
 * The question spreads of all nine chapters, transcribed from the
 * authors' original book exports (the Drive "final 12" files): for each
 * question, the spread's left-face slide, the two option images exactly
 * as the export shows them, which side is correct, and the reveal images
 * for a right/wrong pick (the two caption-less slides that follow the
 * question in the export). The book data matched the exports all along —
 * what broke was the reader showing the wrong faces in the quiz overlay
 * (one face too early), so both the data and the overlay geometry are
 * pinned here.
 */
type ExpectedQ = {
  slide: number;
  left: string;
  right: string;
  correct: "left" | "right";
  answer: string;
  wrong: string;
};

const EXPECTED: Record<EbookKey, Record<string, ExpectedQ[]>> = {
  "adam": {
    "home": [
      {
        "slide": 2,
        "left": "slide_02_1.jpg",
        "right": "slide_02_2.jpg",
        "correct": "left",
        "answer": "slide_03_1.jpg",
        "wrong": "slide_04_1.jpg"
      },
      {
        "slide": 6,
        "left": "slide_06_1.jpg",
        "right": "slide_06_2.jpg",
        "correct": "left",
        "answer": "slide_07_1.jpg",
        "wrong": "slide_08_1.jpg"
      },
      {
        "slide": 10,
        "left": "slide_10_1.jpg",
        "right": "slide_10_2.jpg",
        "correct": "right",
        "answer": "slide_11_1.jpg",
        "wrong": "slide_12_1.jpg"
      }
    ],
    "school": [
      {
        "slide": 15,
        "left": "slide_15_1.jpg",
        "right": "slide_15_2.jpg",
        "correct": "right",
        "answer": "slide_16_1.jpg",
        "wrong": "slide_17_1.jpg"
      },
      {
        "slide": 19,
        "left": "slide_19_1.jpg",
        "right": "slide_19_2.jpg",
        "correct": "left",
        "answer": "slide_20_1.jpg",
        "wrong": "slide_21_1.jpg"
      }
    ],
    "club": [
      {
        "slide": 24,
        "left": "slide_24_1.jpg",
        "right": "slide_24_2.jpg",
        "correct": "right",
        "answer": "slide_25_1.jpg",
        "wrong": "slide_26_1.jpg"
      },
      {
        "slide": 28,
        "left": "slide_28_1.jpg",
        "right": "slide_28_2.jpg",
        "correct": "right",
        "answer": "slide_29_1.jpg",
        "wrong": "slide_30_1.jpg"
      },
      {
        "slide": 32,
        "left": "slide_32_1.jpg",
        "right": "slide_32_2.jpg",
        "correct": "left",
        "answer": "slide_33_1.jpg",
        "wrong": "slide_34_1.jpg"
      }
    ]
  },
  "omar": {
    "home": [
      {
        "slide": 2,
        "left": "omar_s2_0.jpg",
        "right": "omar_s2_1.jpg",
        "correct": "left",
        "answer": "omar_s3.jpg",
        "wrong": "omar_s4.jpg"
      },
      {
        "slide": 6,
        "left": "omar_s6_0.jpg",
        "right": "omar_s6_1.jpg",
        "correct": "right",
        "answer": "omar_s7.jpg",
        "wrong": "omar_s8.jpg"
      },
      {
        "slide": 10,
        "left": "omar_s10_0.jpg",
        "right": "omar_s10_1.jpg",
        "correct": "left",
        "answer": "omar_s11.jpg",
        "wrong": "omar_s12.jpg"
      }
    ],
    "school": [
      {
        "slide": 15,
        "left": "omar_s15_0.jpg",
        "right": "omar_s15_1.jpg",
        "correct": "right",
        "answer": "omar_s16.jpg",
        "wrong": "omar_s17.jpg"
      },
      {
        "slide": 19,
        "left": "omar_s19_0.jpg",
        "right": "omar_s19_1.jpg",
        "correct": "left",
        "answer": "omar_s20.jpg",
        "wrong": "omar_s21.jpg"
      }
    ],
    "club": [
      {
        "slide": 25,
        "left": "omar_s25_0.jpg",
        "right": "omar_s25_1.jpg",
        "correct": "left",
        "answer": "omar_s26.jpg",
        "wrong": "omar_s27.jpg"
      },
      {
        "slide": 29,
        "left": "omar_s29_0.jpg",
        "right": "omar_s29_1.jpg",
        "correct": "left",
        "answer": "omar_s30.jpg",
        "wrong": "omar_s31.jpg"
      }
    ]
  },
  "tala": {
    "home": [
      {
        "slide": 2,
        "left": "image4.jpg",
        "right": "image5.jpg",
        "correct": "left",
        "answer": "image6.jpg",
        "wrong": "image7.jpg"
      },
      {
        "slide": 6,
        "left": "image10.jpg",
        "right": "image11.jpg",
        "correct": "left",
        "answer": "image12.jpg",
        "wrong": "image13.jpg"
      }
    ],
    "school": [
      {
        "slide": 11,
        "left": "image18.jpg",
        "right": "image19.jpg",
        "correct": "left",
        "answer": "image20.jpg",
        "wrong": "image21.jpg"
      },
      {
        "slide": 15,
        "left": "image24.jpg",
        "right": "image25.jpg",
        "correct": "left",
        "answer": "image26.jpg",
        "wrong": "image27.jpg"
      },
      {
        "slide": 19,
        "left": "image30.jpg",
        "right": "image31.jpg",
        "correct": "left",
        "answer": "image26.jpg",
        "wrong": "image27.jpg"
      }
    ],
    "club": [
      {
        "slide": 25,
        "left": "image38.jpg",
        "right": "image39.jpg",
        "correct": "left",
        "answer": "image40.jpg",
        "wrong": "image41.jpg"
      },
      {
        "slide": 29,
        "left": "image45.jpg",
        "right": "image44.jpg",
        "correct": "right",
        "answer": "image46.jpg",
        "wrong": "image47.jpg"
      }
    ]
  }
};

const base = (src: string) => src.split("/").pop() ?? "";

function chapterOf(bookKey: EbookKey, chapterKey: string) {
  const chapter = getChapter(bookKey, chapterKey);
  if (!chapter) throw new Error(`no chapter ${bookKey}/${chapterKey}`);
  return chapterBook(EBOOKS[bookKey], chapter);
}

/** Builds the reader's face list exactly as InteractiveBook does. */
function buildConfig(book: ReturnType<typeof chapterOf>): BookFace[] {
  const faces: BookFace[] = [{ type: "cover" }];
  book.storyPages.forEach((page) => faces.push({ type: "image-page", ...page }));
  faces.push({ type: "end-pic" }, { type: "the-end" }, { type: "back-cover" });
  if (faces.length % 2) faces.push({ type: "blank" });
  return faces;
}

describe("book questions — exactly as the original exports", () => {
  for (const bookKey of Object.keys(EXPECTED) as EbookKey[]) {
    for (const [chapterKey, expected] of Object.entries(EXPECTED[bookKey])) {
      it(`${bookKey}/${chapterKey}: question spreads, options and answers match the export`, () => {
        const book = chapterOf(bookKey, chapterKey);
        const config = buildConfig(book);
        const found: ExpectedQ[] = [];
        const spreads = Math.floor(book.storyPages.length / 2);
        for (let spread = 0; spread < spreads; spread++) {
          const { left, right } = quizFaces(config, spread);
          if (left?.type !== "image-page" || right?.type !== "image-page") continue;
          const isQ = Boolean(left.q) || left.caption === book.question;
          if (!isQ) continue;
          const key = String(left.slide);
          found.push({
            slide: left.slide,
            left: base(left.src),
            right: base(right.src),
            correct: book.quizCorrect[key] as "left" | "right",
            answer: base(book.quizAnswer[key]?.src ?? ""),
            wrong: base(book.quizWrong[key]?.src ?? ""),
          });
        }
        expect(found).toEqual(expected);
      });
    }
  }
});
