"use client";

import type { Locale } from "@/lib/i18n";
import { useCallback, useEffect, useState, type ReactNode } from "react";

import "@/styles/landscape-frame.css";

const PORTRAIT_PHONE =
  "(orientation: portrait) and (max-width: 600px) and (pointer: coarse)";

const COPY = {
  ar: {
    title: "لف موبايلك بالعرض",
    body: "الجزيرة أحلى وأوسع لما الموبايل يبقى بالعرض.",
    go: "كمّل بالعرض",
    note: "لو الموبايل ما لفّش لوحده، لفّه بإيدك.",
  },
  en: {
    title: "Turn your phone sideways",
    body: "The island looks best and widest in landscape.",
    go: "Play in landscape",
    note: "If it does not turn by itself, just rotate your phone.",
  },
} as const;

/**
 * Keeps the map and the island rooms landscape on phones.
 * 1. Portrait phone: a gentle "turn your phone" card.
 * 2. Its button tries fullscreen + screen.orientation.lock("landscape")
 *    (works on Android Chrome; browsers like iOS Safari refuse).
 * 3. If the lock is refused, the scene is rotated 90deg with CSS so it still
 *    plays as a wide landscape scene. Turning the phone ends the fallback.
 */
export default function LandscapeFrame({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const copy = COPY[locale];
  const [portrait, setPortrait] = useState(false);
  const [forced, setForced] = useState(false);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(PORTRAIT_PHONE);
    const coarse = window.matchMedia("(pointer: coarse)");
    const update = () => {
      // Ask once per session: if an earlier island screen already fell
      // back to the CSS rotation, later screens start rotated instead of
      // showing the "turn your phone" card again on every single screen.
      try {
        if (window.sessionStorage.getItem("looply:landscape") === "forced") {
          setForced(true);
        }
      } catch {
        /* private mode: just ask again */
      }
      setPortrait(mq.matches);
      const short = Math.min(window.innerWidth, window.innerHeight);
      setCompact(coarse.matches && short <= 600);
    };
    update();
    mq.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      mq.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // No unlock on unmount: the child journey moves between framed screens
  // (home, map, room, book), and tearing the lock down on every hop made
  // the next screen ask for landscape all over again. The dashboard and
  // the public site release the lock when they mount (OrientationUnlock).

  const goLandscape = useCallback(async () => {
    try {
      await document.documentElement.requestFullscreen?.();
    } catch {
      /* fullscreen is optional; the lock below may still work */
    }
    try {
      const orientation = screen.orientation as ScreenOrientation & {
        lock?: (o: string) => Promise<void>;
      };
      if (!orientation?.lock) throw new Error("no lock");
      await orientation.lock("landscape");
    } catch {
      setForced(true); // iOS and others: rotate with CSS instead
      try {
        window.sessionStorage.setItem("looply:landscape", "forced");
      } catch {
        /* private mode */
      }
    }
  }, []);

  const rotated = portrait && forced;

  return (
    <div
      className={`ls-frame${rotated ? " is-forced" : ""}${compact ? " is-compact" : ""}`}
      dir={locale === "ar" ? "rtl" : "ltr"}
    >
      {children}
      {portrait && !forced && (
        <div className="ls-prompt" role="dialog" aria-live="polite">
          <div className="ls-card">
            <div className="ls-phone" aria-hidden>
              <span />
            </div>
            <h2>{copy.title}</h2>
            <p>{copy.body}</p>
            <button type="button" onClick={goLandscape}>
              {copy.go}
            </button>
            <small>{copy.note}</small>
          </div>
        </div>
      )}
    </div>
  );
}
