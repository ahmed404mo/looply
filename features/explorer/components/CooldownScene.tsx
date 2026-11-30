"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";

import "@/styles/cooldown.css";

type Copy = {
  eyebrow: string;
  title: string;
  description: string;
  back: string;
  returnIn: string;
  ready: string;
  playNow: string;
  soon: string;
  sleepyNote: string;
};

function formatWait(ms: number, locale: Locale, soon: string) {
  const minutes = Math.ceil(ms / 60_000);
  if (minutes < 1) return soon;
  const number = new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US");
  if (minutes < 60) {
    return locale === "ar"
      ? `${number.format(minutes)} دقيقة`
      : `${number.format(minutes)} min`;
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (locale === "ar") {
    return `${number.format(hours)} ساعة${rest ? ` و${number.format(rest)} دقيقة` : ""}`;
  }
  return `${number.format(hours)}h${rest ? ` ${number.format(rest)}m` : ""}`;
}

/**
 * The "time is up" screen: one landscape scene that never scrolls, a live
 * countdown, and a way out. When the wait ends the card flips to "ready" with
 * a Play button, so the child is never left on a stale screen.
 */
export default function CooldownScene({
  locale,
  childName,
  timeLeftMs,
  playHref,
  backHref,
  copy,
}: {
  locale: Locale;
  childName: string;
  timeLeftMs: number;
  playHref: string;
  backHref: string;
  copy: Copy;
}) {
  const [deadline] = useState(() => Date.now() + timeLeftMs);
  const [left, setLeft] = useState(timeLeftMs);

  useEffect(() => {
    const tick = () => setLeft(Math.max(0, deadline - Date.now()));
    const id = window.setInterval(tick, 5_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [deadline]);

  const ready = left <= 0;

  return (
    <main className="cd-scene" dir={locale === "ar" ? "rtl" : "ltr"}>
      <div className="cd-hero" aria-hidden>
        <span className="cd-zzz cd-zzz--1">z</span>
        <span className="cd-zzz cd-zzz--2">z</span>
        <span className="cd-zzz cd-zzz--3">Z</span>
        {/* eslint-disable-next-line @next/next/no-img-element -- static art */}
        <img className="cd-boy" src="/child-islands/boy-sleep.webp" alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element -- static art */}
        <img className="cd-fox" src="/child-islands/fox-sleep.webp" alt="" />
        <span className="cd-moon" />
      </div>

      <section className="cd-card" aria-live="polite">
        <p className="cd-eyebrow">{copy.eyebrow}</p>
        <h1 className="cd-title">{ready ? copy.ready : copy.title}</h1>
        {!ready && <p className="cd-desc">{copy.description}</p>}

        {ready ? null : (
          <div className="cd-time">
            <span className="cd-time__label">{copy.returnIn}</span>
            <strong dir={locale === "ar" ? "rtl" : "ltr"}>
              {formatWait(left, locale, copy.soon)}
            </strong>
            <span className="cd-time__name">{childName}</span>
          </div>
        )}

        <div className="cd-actions">
          {ready && (
            <Link href={playHref} className="cd-btn cd-btn--play">
              {copy.playNow}
            </Link>
          )}
          <Link
            href={backHref}
            className={ready ? "cd-btn cd-btn--ghost" : "cd-btn cd-btn--play"}
          >
            {copy.back}
          </Link>
        </div>
        {!ready && <p className="cd-note">{copy.sleepyNote}</p>}
      </section>
    </main>
  );
}
