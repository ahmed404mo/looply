"use client";

/* eslint-disable @next/next/no-img-element -- exported book artwork is served from /public/ebooks */
import type { EbookData } from "@/features/explorer/ebooks";
import {
  getCachedAudio,
  preloadAudio,
  setCachedAudioMuted,
} from "@/features/explorer/audio-cache";
import type { Locale } from "@/lib/i18n";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Gem,
  Hand,
  LoaderCircle,
  Pause,
  Play,
  Volume1,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

import "@/styles/interactive-book.css";
import "@/styles/interactive-book-frames.css";

import { quizFaces, type BookFace } from "@/features/explorer/book-faces";

type Side = "left" | "right";
type Pick = "idle" | "right" | "wrong";
type Reveal = { src: string; pos: number; right: boolean };

const CHROME = {
  en: {
    score: "Score",
    back: "Back",
    hint: "Choose the right picture",
    great: "Great job!",
    tryAgain: "Try again",
    next: "Next",
    theEnd: ["The", "End"],
  },
  ar: {
    score: "النقاط",
    back: "رجوع",
    hint: "اختار الصورة الصح",
    great: "أحسنت!",
    tryAgain: "حاول تاني",
    next: "التالي",
    theEnd: ["النهاية", ""],
  },
} as const;

/** Arabic copy for the quiz prompts that the exported books only ship in English. */
const QUIZ_AR: Record<string, string> = {
  "1. Choose the item we use when washing our hands.": "١. اختار الحاجة اللي بنستخدمها لما نغسل إيدينا.",
  "1. Choose the picture where Omar is brushing his teeth.": "١. اختار الصورة اللي عمر بيغسل فيها سنانه.",
  "2. Choose the school uniform.": "٢. اختار الزي المدرسي.",
  "3. Choose the red circle.": "٣. اختار الدايرة الحمرا.",
  "4. Choose the red apple.": "٤. اختار التفاحة الحمرا.",
  "5. Choose the correct curved line.": "٥. اختار الخط المنحني الصح.",
  "6. Choose the right sportswear for the club.": "٦. اختار لبس الرياضة المناسب للنادي.",
  "7. Choose the right swimming coach.": "٧. اختار مدرب السباحة الصح.",
  "Choose school clothes.": "اختار هدوم المدرسة.",
  "Choose the banana.": "اختار الموزة.",
  "Choose the good behavior.": "اختار التصرف الحلو.",
  "Choose the right picture": "اختار الصورة الصح",
  "What should Adam do next?": "آدم المفروض يعمل إيه بعد كده؟",
  "Question 1": "السؤال ١",
  "Question 2": "السؤال ٢",
  "Question 3": "السؤال ٣",
  "Question 4": "السؤال ٤",
  "Question 5": "السؤال ٥",
  "Question 6": "السؤال ٦",
  "Question 7": "السؤال ٧",
};

const STAR_PATH =
  "M12 1.5l3 7 7.5.6-5.7 4.9 1.8 7.4L12 17.5 5.4 21.4l1.8-7.4L1.5 9.1 9 8.5z";

/** Native React port of the exported interactive story books. */
export default function InteractiveBook({
  book,
  locale,
  backHref,
  finish,
  onProgress,
}: {
  book: EbookData;
  locale: Locale;
  /** Where Back goes; defaults to history back / dashboard. */
  backHref?: string;
  /** Call-to-action shown once the book is finished. */
  finish?: { href: string; label: string };
  /** Reports (currentSheet, totalSheets) on every page turn. */
  onProgress?: (sheet: number, numSheets: number) => void;
}) {
  const router = useRouter();
  const config = useMemo<BookFace[]>(() => {
    const faces: BookFace[] = [{ type: "cover" }];
    book.storyPages.forEach((page) => faces.push({ type: "image-page", ...page }));
    faces.push({ type: "end-pic" }, { type: "the-end" }, { type: "back-cover" });
    if (faces.length % 2) faces.push({ type: "blank" });
    return faces;
  }, [book.storyPages]);
  const numSheets = Math.ceil(config.length / 2);

  const [sheet, setSheet] = useState(0);
  const [score, setScore] = useState(0);
  const [solved, setSolved] = useState<Set<number>>(() => new Set());
  const [quizSpread, setQuizSpread] = useState<number | null>(null);
  const [picks, setPicks] = useState<Record<Side, Pick>>({
    left: "idle",
    right: "idle",
  });
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const [message, setMessage] = useState("");
  const [quizText, setQuizText] = useState({ title: book.question, sub: book.sub });
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const chrome = CHROME[locale];
  const rtl = locale === "ar";

  // One unified audio system: every clip in the chapter (narration,
  // question audio, win/wrong/question sfx) plays from the shared audio
  // cache (../audio-cache), which the chapter-select screen already warmed
  // before the reader opened — so turning a page plays instantly instead
  // of waiting on the network, and the play button shows a spinner while
  // a clip is still buffering.
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);

  // The visible spread's pictures: the stage shows a spinner until they
  // are ready (instant when cached), so a slow connection never leaves
  // the child looking at empty pages. Tracked as the src list that has
  // finished loading; anything else counts as still loading.
  const spreadSrcs = [config[sheet * 2 - 1], config[sheet * 2]]
    .map((face) => (face && "src" in face ? face.src : undefined))
    .filter((src): src is string => Boolean(src));
  const spreadKey = spreadSrcs.join("|");
  const [readySpread, setReadySpread] = useState("");
  const imgLoading = spreadSrcs.length > 0 && readySpread !== spreadKey;
  useEffect(() => {
    if (spreadSrcs.length === 0) return;
    let cancelled = false;
    let pending = 0;
    const done = () => {
      if (!cancelled && pending === 0) setReadySpread(spreadKey);
    };
    spreadSrcs.forEach((src) => {
      const img = new Image();
      img.src = src;
      if (img.complete && img.naturalWidth > 0) return;
      pending += 1;
      img.onload = () => { pending -= 1; done(); };
      img.onerror = () => { pending -= 1; done(); };
    });
    // Cached images complete synchronously; still report via a tick so
    // the state update never lands inside the effect body itself.
    const timer = pending === 0 ? window.setTimeout(done, 0) : null;
    return () => {
      cancelled = true;
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [spreadKey, spreadSrcs]);
  const getAudio = getCachedAudio;
  const timersRef = useRef<number[]>([]);
  const closeTimerRef = useRef<number | null>(null);
  const directionRef = useRef(0);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  }, []);

  const later = useCallback((fn: () => void, delay: number) => {
    timersRef.current.push(window.setTimeout(fn, delay));
  }, []);

  const playAudio = useCallback(
    (src: string) => {
      if (!src) return;
      const el = getAudio(src);
      const prev = currentAudioRef.current;
      if (prev && prev !== el) {
        prev.pause();
        prev.currentTime = 0;
      }
      currentAudioRef.current = el;
      el.currentTime = 0;
      if (el.readyState >= 3) {
        setAudioLoading(false);
      } else {
        setAudioLoading(true);
        const done = () => {
          setAudioLoading(false);
          el.removeEventListener("canplay", done);
          el.removeEventListener("playing", done);
          el.removeEventListener("error", done);
        };
        el.addEventListener("canplay", done);
        el.addEventListener("playing", done);
        el.addEventListener("error", done);
      }
      el.play().catch(() => setAudioLoading(false));
    },
    [getAudio],
  );

  const playSfx = useCallback(
    (kind: "win" | "wrong") => {
      const el = getAudio(kind === "win" ? book.sfx.win : book.sfx.wrong);
      el.currentTime = 0;
      el.play().catch(() => {});
    },
    [book.sfx, getAudio],
  );

  // Preload the whole chapter's audio up front (loading files needs no
  // user gesture; only playback does), so page turns never wait on audio.
  // Usually a no-op: the chapter-select screen already warmed the cache.
  useEffect(() => {
    const srcs = new Set<string>();
    Object.values(book.narration).forEach((n) => n?.src && srcs.add(n.src));
    Object.values(book.questionAudio ?? {}).forEach((src) => src && srcs.add(src));
    Object.values(book.sfx).forEach((src) => src && srcs.add(src));
    preloadAudio(srcs);
  }, [book]);

  const stopPlayback = useCallback(() => {
    clearTimers();
    currentAudioRef.current?.pause();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [clearTimers]);

  // A spread's LEFT face is config[spread * 2 + 1]: config[0] is the
  // cover, so the visible spread at flip-count k shows the back of sheet
  // k-1 (config[2k-1]) and the front of sheet k (config[2k]). Reading
  // config[spread * 2] instead pointed every narration/quiz trigger at
  // the previous spread's right face — one spread late, and the first
  // spread never triggered at all (it read the cover). The export keys
  // narration and quizzes by the spread's left page, as done here.
  const slideOf = useCallback(
    (spread: number) => {
      const face = config[spread * 2 + 1];
      return face?.type === "image-page" ? face.slide : null;
    },
    [config],
  );

  const isQuestion = useCallback(
    (spread: number) => {
      const face = config[spread * 2 + 1];
      return (
        face?.type === "image-page" &&
        (Boolean(face.q) || face.caption === book.question)
      );
    },
    [book.question, config],
  );

  const isSolvedQuestion = useCallback(
    (spread: number) => {
      const slide = slideOf(spread);
      return slide !== null && isQuestion(spread) && solved.has(slide);
    },
    [isQuestion, slideOf, solved],
  );

  const isUnsolvedQuestion = useCallback(
    (spread: number) => {
      const slide = slideOf(spread);
      return slide !== null && isQuestion(spread) && !solved.has(slide);
    },
    [isQuestion, slideOf, solved],
  );

  /** Same question audio/copy as the exported book: recorded clip per slide,
   *  browser narration only as the export's final fallback. */
  const speakQuestion = useCallback(
    (slide?: number | null) => {
      if (muted) return;
      const current =
        slide == null ? (quizSpread === null ? null : slideOf(quizSpread)) : slide;
      const recorded =
        current === null ? undefined : book.questionAudio?.[String(current)];
      const src = recorded || book.sfx.question;
      if (src) {
        playAudio(src);
        return;
      }
      const raw =
        current === null
          ? book.question
          : book.questions?.[String(current)]?.title || book.question;
      const text = raw.replace(/^\d+\.\s*/, "");
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    },
    [
      book.question,
      book.questions,
      book.questionAudio,
      book.sfx.question,
      muted,
      playAudio,
      quizSpread,
      slideOf,
    ],
  );

  const flipForward = useCallback(() => {
    directionRef.current = 1;
    setSheet((current) => {
      let next = current + 1;
      while (next < numSheets && isSolvedQuestion(next - 1)) next += 1;
      return Math.min(next, numSheets);
    });
  }, [isSolvedQuestion, numSheets]);

  const flipBack = useCallback(() => {
    directionRef.current = -1;
    setSheet((current) => {
      let next = current - 1;
      while (next > 0 && isSolvedQuestion(next - 1)) next -= 1;
      return Math.max(next, 0);
    });
  }, [isSolvedQuestion]);

  const beginStory = useCallback(() => {
    if (started) return;
    setStarted(true);
    setPlaying(true);
    // Opening the book means turning onto the first spread, so its
    // narration starts with the tap — not after another button press.
    if (sheet === 0) flipForward();
  }, [started, sheet, flipForward]);

  const exitBook = useCallback(() => {
    if (backHref) router.push(backHref);
    else if (window.history.length > 1) router.back();
    else router.push(`/${locale}/dashboard`);
  }, [backHref, locale, router]);

  useEffect(() => {
    onProgress?.(sheet, numSheets);
  }, [sheet, numSheets, onProgress]);

  const openQuiz = useCallback(
    (spread: number) => {
      if (!isQuestion(spread)) return;
      const slide = slideOf(spread);
      const copy = slide === null ? undefined : book.questions?.[String(slide)];
      setQuizText({
        title: copy?.title ?? book.question,
        sub: copy?.sub ?? book.sub,
      });
      setQuizSpread(spread);
      setPicks({ left: "idle", right: "idle" });
      setReveal(null);
      setMessage("");
      speakQuestion(slide);
    },
    [book.question, book.questions, book.sub, isQuestion, slideOf, speakQuestion],
  );

  const quizPick = useCallback(
    (side: Side) => {
      // A wrong pick only disables that card — the export lets the child retry.
      if (quizSpread === null || reveal?.right) return;
      const slide = slideOf(quizSpread);
      if (slide === null) return;
      const correct = book.quizCorrect[String(slide)] === side;
      stopPlayback();
      setAudioLoading(false);

      if (correct) {
        const answer = book.quizAnswer[String(slide)];
        setPicks((current) => ({ ...current, [side]: "right" }));
        setSolved((current) => new Set(current).add(slide));
        setScore((current) => current + 10);
        setReveal({
          src: answer?.src ?? "",
          pos: answer?.pos ?? 50,
          right: true,
        });
        setMessage(chrome.great);
        playSfx("win");
      } else {
        const wrong = book.quizWrong[String(slide)] ?? book.quizAnswer[String(slide)];
        setPicks((current) => ({ ...current, [side]: "wrong" }));
        setReveal({
          src: wrong?.src ?? "",
          pos: wrong?.pos ?? 50,
          right: false,
        });
        setMessage(chrome.tryAgain);
        playSfx("wrong");
      }
    },
    [book.quizAnswer, book.quizCorrect, book.quizWrong, chrome.great, chrome.tryAgain, playSfx, quizSpread, reveal, slideOf, stopPlayback],
  );

  const quizContinue = useCallback(() => {
    if (!reveal?.right) return;
    setQuizSpread(null);
    setReveal(null);
    setPicks({ left: "idle", right: "idle" });
    setMessage("");
    flipForward();
  }, [flipForward, reveal]);

  const nextPage = useCallback(() => {
    if (quizSpread !== null) return;
    if (!started) {
      // First tap on the cover: beginStory already turns onto spread one.
      beginStory();
      return;
    }
    if (sheet < numSheets && isUnsolvedQuestion(sheet - 1)) return;
    flipForward();
  }, [beginStory, flipForward, isUnsolvedQuestion, numSheets, quizSpread, sheet, started]);

  const prevPage = useCallback(() => {
    if (quizSpread !== null) return;
    flipBack();
  }, [flipBack, quizSpread]);

  // Tapping the book itself is the gesture a child tries first: on the
  // cover it opens the story; while reading, the right half of the book
  // turns forward and the left half turns back — the page edge that
  // physically flips is the right one in both languages (the sheets are
  // not mirrored). Before this, the pages had no click handler at all,
  // so a tap on the cover did nothing and only the small control
  // buttons started the story (live QA, 2026-11-30).
  const bookTap = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (!started) {
        beginStory();
        return;
      }
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX - rect.left > rect.width / 2) nextPage();
      else prevPage();
    },
    [started, beginStory, nextPage, prevPage],
  );

  const togglePlay = useCallback(() => {
    if (!started) {
      beginStory();
      return;
    }
    setPlaying((current) => !current);
  }, [started, beginStory]);

  const toggleMute = useCallback(() => {
    setMuted((current) => !current);
  }, []);

  // Narration and quiz triggers follow the visible spread, as in the export.
  useEffect(() => {
    // While the quiz overlay is open it owns the audio: opening it starts
    // the question clip on its own (openQuiz -> speakQuestion), and this
    // effect must not stopPlayback() over it. Its re-run when quizSpread
    // changed used to pause the question clip the instant it started, so
    // a question only ever spoke after pressing the sound button.
    if (quizSpread !== null) return;
    stopPlayback();
    later(() => setAudioLoading(false), 0);
    if (!started) return;
    const onCover = sheet <= 0 || sheet >= numSheets;
    if (onCover) return;

    const spread = sheet - 1;
    if (isUnsolvedQuestion(spread)) {
      later(() => openQuiz(spread), 900);
      return;
    }

    const slide = slideOf(spread);
    const narration = slide === null ? undefined : book.narration[String(slide)];
    if (narration && playing) later(() => playAudio(narration.src), 150);
  }, [
    book.narration,
    isUnsolvedQuestion,
    later,
    numSheets,
    openQuiz,
    playing,
    playAudio,
    quizSpread,
    sheet,
    slideOf,
    started,
    stopPlayback,
  ]);

  // The export flips on to the back cover a few seconds after The End.
  useEffect(() => {
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
    if (sheet !== numSheets - 1 || directionRef.current !== 1) return;
    closeTimerRef.current = window.setTimeout(() => {
      if (sheet === numSheets - 1) flipForward();
    }, 4500);
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, [flipForward, numSheets, sheet]);

  useEffect(() => {
    setCachedAudioMuted(muted);
  }, [muted]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // In Arabic the book reads right-to-left: forward is the LEFT arrow.
      if (event.key === "ArrowRight") (rtl ? prevPage : nextPage)();
      if (event.key === "ArrowLeft") (rtl ? nextPage : prevPage)();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [nextPage, prevPage, rtl]);

  useEffect(
    () => () => {
      stopPlayback();
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    },
    [stopPlayback],
  );

  const renderFace = (data: BookFace | undefined) => {
    if (!data) return null;
    if (data.type === "cover") {
      return <img src={book.cover} className="cover-img cover-art" alt="" />;
    }
    if (data.type === "image-page") {
      return (
        <div className="pic-page">
          <div className="pic-frame" style={{ aspectRatio: data.ratio }}>
            <img src={data.src} alt={data.caption || book.title} />
          </div>
          {data.caption ? (
            <div className="pic-caption">
              <span>{locale === "ar" ? QUIZ_AR[data.caption] ?? data.caption : data.caption}</span>
            </div>
          ) : null}
        </div>
      );
    }
    if (data.type === "end-pic") {
      return (
        <div className="pic-page back-cover-page">
          <div className="pic-frame" style={{ aspectRatio: 1 }}>
            <img src={book.back} alt="" />
          </div>
        </div>
      );
    }
    if (data.type === "the-end") {
      return (
        <div className="end-page">
          {["s1", "s2", "s3"].map((position) => (
            <svg key={position} className={`end-star ${position}`} viewBox="0 0 24 24">
              <path d={STAR_PATH} />
            </svg>
          ))}
          <div className="end-the">{chrome.theEnd[0]}</div>
          {chrome.theEnd[1] ? <div className="end-end">{chrome.theEnd[1]}</div> : null}
        </div>
      );
    }
    if (data.type === "back-cover") return <div className="back-leather" />;
    return <div className="text-container" />;
  };

  const noBorderTypes = new Set(["personal-data", "book-desc", "memory-game", "video-page", "quiz-part"]);
  const quizPair = quizSpread === null ? null : quizFaces(config, quizSpread);
  const quizLeft = quizPair?.left ?? null;
  const quizRight = quizPair?.right ?? null;

  return (
    <section
      className={`interactive-book${quizSpread !== null ? " quiz-open" : ""}`}
      data-book={book.key}
      aria-label={book.title}
    >
      <div
        className="ib-canvas"
        style={{ backgroundImage: `url("${book.background}")` }}
        aria-hidden
      />

      <div className="score-board" dir={locale === "ar" ? "rtl" : "ltr"}>
        <Gem aria-hidden size={18} />
        <span>{chrome.score}: </span>
        <span>{score}</span>
      </div>

      <div className="quiz-hint" id="quizHint">
        <Hand aria-hidden size={18} /> {chrome.hint}
      </div>

      <button type="button" className="ib-exit" onClick={exitBook}>
        <ArrowLeft aria-hidden size={18} />
        <span>{chrome.back}</span>
      </button>

      <div className="stage">
        {(imgLoading || audioLoading) && (
          <div className="ib-loading" role="status" aria-label={locale === "ar" ? "جاري التحميل" : "Loading"}>
            <span className="ib-loading-spin" aria-hidden />
          </div>
        )}
        <div
          className={`book${sheet <= 0 ? " on-front" : ""}${sheet >= numSheets ? " on-back" : ""}${sheet > 0 && sheet < numSheets ? " reading" : ""}`}
          onClick={bookTap}
        >
          <div className="book-frame" aria-hidden>
            <i />
            <i />
            <i />
            <i />
            <b />
            <b />
          </div>
          {Array.from({ length: numSheets }, (_, index) => {
            const front = config[index * 2];
            const back = config[index * 2 + 1];
            const flipped = index < sheet;
            const frontNoBorder =
              front?.type === "cover" || (front ? noBorderTypes.has(front.type) : false);
            const backNoBorder = back ? noBorderTypes.has(back.type) : false;
            return (
              <div
                key={index}
                className={`page${flipped ? " flipped" : ""}${back?.type === "back-cover" ? " closing-sheet" : ""}${index === 0 ? " ib-page-0" : ""}`}
                style={{ zIndex: flipped ? index : numSheets - index }}
                aria-hidden
              >
                <div className={`front${frontNoBorder ? " no-border" : ""}`}>
                  {renderFace(front)}
                </div>
                <div className={`back${backNoBorder ? " no-border" : ""}`}>
                  {renderFace(back)}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div
        className={`quiz-overlay${quizSpread !== null ? " show" : ""}`}
        role="dialog"
        aria-modal={quizSpread !== null}
        aria-hidden={quizSpread === null}
      >
        <div className="qz-head">
          <div>
            <div className="qz-title">{locale === "ar" ? QUIZ_AR[quizText.title] ?? quizText.title : quizText.title}</div>
            <div className="qz-sub">{locale === "ar" ? QUIZ_AR[quizText.sub] ?? quizText.sub : quizText.sub}</div>
          </div>
          <button
            type="button"
            className="qz-sound"
            onClick={() => speakQuestion()}
            aria-label="Replay question"
          >
            <Volume1 className="ib-icon" aria-hidden size={20} />
          </button>
        </div>
        <div className="qz-stage">
          <div
            className={`qz-answer${reveal ? " reveal" : ""}${reveal && !reveal.right ? " wrong" : ""}`}
          >
            <span className="qz-q" aria-hidden>
              ?
            </span>
            {reveal ? (
              <img
                key={reveal.src}
                src={reveal.src}
                alt=""
                style={{ objectPosition: `${reveal.pos}% 50%` }}
              />
            ) : null}
          </div>
          <div className="qz-cards">
            {(["left", "right"] as const).map((side, index) => {
              const face = side === "left" ? quizLeft : quizRight;
              const src = face?.type === "image-page" ? face.src : "";
              return (
                <button
                  key={side}
                  type="button"
                  className={`qz-card ${picks[side]}`}
                  disabled={reveal?.right === true || picks[side] !== "idle" || !src}
                  onClick={() => quizPick(side)}
                >
                  <img src={src} alt="" />
                  <span className="qz-num">{index + 1}</span>
                  <span className="qz-badge" aria-hidden>
                    <span className="ib-badge-icon">
                      {picks[side] === "right" ? (
                        <Check size={18} strokeWidth={3} />
                      ) : picks[side] === "wrong" ? (
                        <X size={18} strokeWidth={3} />
                      ) : null}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="qz-foot">
          <div
            className={`qz-msg${reveal?.right ? " good" : reveal ? " bad" : ""}`}
            aria-live="polite"
          >
            {message}
          </div>
          <button
            type="button"
            className={`qz-next${reveal?.right ? " show" : ""}`}
            onClick={quizContinue}
          >
            <span>{chrome.next}</span>
            <span aria-hidden>→</span>
          </button>
        </div>
      </div>

      {finish && sheet >= numSheets ? (
        <Link className="ib-finish" href={finish.href}>
          {finish.label}
        </Link>
      ) : null}

      <div className="controls-bar" aria-label="Book controls">
        <button type="button" className="ctrl-btn" onClick={prevPage} aria-label="Previous page">
          {rtl ? (
            <ArrowRight className="ib-icon" aria-hidden size={20} />
          ) : (
            <ArrowLeft className="ib-icon" aria-hidden size={20} />
          )}
        </button>
        <button type="button" className="ctrl-btn" onClick={togglePlay} aria-label={playing ? "Pause narration" : "Play narration"} aria-busy={audioLoading}>
          {audioLoading ? (
            <LoaderCircle className="ib-icon ib-spin" aria-hidden size={20} />
          ) : playing ? (
            <Pause className="ib-icon" aria-hidden size={20} />
          ) : (
            <Play className="ib-icon" aria-hidden size={20} />
          )}
        </button>
        <button type="button" className="ctrl-btn" onClick={toggleMute} aria-label={muted ? "Unmute" : "Mute"}>
          {muted ? (
            <VolumeX className="ib-icon" aria-hidden size={20} />
          ) : (
            <Volume2 className="ib-icon" aria-hidden size={20} />
          )}
        </button>
        <span className="page-num" dir="ltr">
          {sheet} / {numSheets}
        </span>
        <button type="button" className="ctrl-btn" onClick={nextPage} aria-label="Next page">
          {rtl ? (
            <ArrowLeft className="ib-icon" aria-hidden size={20} />
          ) : (
            <ArrowRight className="ib-icon" aria-hidden size={20} />
          )}
        </button>
      </div>
    </section>
  );
}
