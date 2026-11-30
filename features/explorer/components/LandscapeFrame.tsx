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
 * Keeps the whole child journey landscape on phones.
 * - Portrait phone: a full-screen "turn your phone" scene in the app's art
 *   style replaces the squeezed portrait layout. It cannot be dismissed;
 *   turning the phone is what closes it.
 * - The scene tries screen.orientation.lock("landscape") quietly on arrival
 *   (works in installed apps) and again, with fullscreen, from its button
 *   (Android Chrome). Browsers that refuse (iOS Safari) just keep the prompt
 *   until the phone is turned.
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
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(PORTRAIT_PHONE);
    const coarse = window.matchMedia("(pointer: coarse)");
    const update = () => {
      setPortrait(mq.matches);
      const short = Math.min(window.innerWidth, window.innerHeight);
      setCompact(coarse.matches && short <= 600);
    };
    update();
    // Quiet first try: allowed without fullscreen in installed web apps.
    try {
      const o = screen.orientation as ScreenOrientation & {
        lock?: (o: string) => Promise<void>;
      };
      if (coarse.matches && o?.lock) void o.lock("landscape").catch(() => {});
    } catch {
      /* refused: the prompt covers it */
    }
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
      await orientation?.lock?.("landscape");
    } catch {
      /* iOS and others: the prompt stays until the phone is turned */
    }
  }, []);

  return (
    <div
      className={`ls-frame${compact ? " is-compact" : ""}`}
      dir={locale === "ar" ? "rtl" : "ltr"}
    >
      {children}
      {portrait && (
        <div className="ls-prompt" role="dialog" aria-live="polite">
          <div className="ls-card">
            <svg className="ls-phone" viewBox="0 0 24 24" fill="none" aria-hidden>
              <rect x="7" y="2.5" width="10" height="19" rx="2.5" stroke="currentColor" strokeWidth="2" />
              <path d="M3.5 15.5a9 9 0 0 0 2 4.5M20.5 8.5a9 9 0 0 0-2-4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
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
