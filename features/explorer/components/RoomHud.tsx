"use client";

/* eslint-disable @next/next/no-img-element -- tiny static HUD icons sized by CSS */
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { UNLIMITED_PLAY_MS } from "../constants";

/** Arabic minute wording for the 1..20 range a play window can show. */
function minutesLabel(locale: Locale, minutes: number): string {
  if (locale === "en") return `${minutes} min`;
  if (minutes === 1) return "دقيقة واحدة";
  if (minutes === 2) return "دقيقتان";
  if (minutes <= 10) return `${minutes} دقائق`;
  return `${minutes} دقيقة`;
}

/**
 * The room's live status pill: one star per milestone (video watched, story
 * completed, game unlocked) and the real remaining minutes of today's play
 * window, counting down while the child plays. The lock leads back to the
 * parent dashboard. Icons are sliced from the original room HUD artwork so
 * the chip keeps the glossy game style; only the values are live.
 */
export default function RoomHud({
  locale,
  timeLeftMs,
  stars,
}: {
  locale: Locale;
  /** Remaining play time when the page rendered; counts down client-side. */
  timeLeftMs: number;
  /** [video watched, story completed, game unlocked] for the open island. */
  stars: readonly [boolean, boolean, boolean];
}) {
  const [leftMs, setLeftMs] = useState(timeLeftMs);

  useEffect(() => {
    const deadline = Date.now() + timeLeftMs;
    const tick = () => setLeftMs(Math.max(0, deadline - Date.now()));
    tick();
    const id = window.setInterval(tick, 5000);
    return () => window.clearInterval(id);
  }, [timeLeftMs]);

  const minutes = Math.ceil(leftMs / 60000);
  // Demo accounts get a full-day sentinel: no countdown on their HUD.
  const unlimited = timeLeftMs >= UNLIMITED_PLAY_MS;

  return (
    <div className="ci-room-hud">
      <div className="ci-room-hud__pill" role="status">
        {stars.map((earned, index) => (
          <img
            key={index}
            className="ci-room-hud__star"
            src={
              earned
                ? "/child-islands/hud-star-on.png"
                : "/child-islands/hud-star-off.png"
            }
            alt=""
          />
        ))}
        {!unlimited && (
          <>
            <span className="ci-room-hud__divider" aria-hidden="true" />
            <img
              className="ci-room-hud__clock"
              src="/child-islands/hud-clock.png"
              alt=""
            />
            <span className="ci-room-hud__minutes">
              {leftMs > 0 && leftMs <= 60000
                ? locale === "ar"
                  ? "أقل من دقيقة"
                  : "< 1 min"
                : minutesLabel(locale, minutes)}
            </span>
          </>
        )}
      </div>
      <Link
        href={`/${locale}/dashboard`}
        className="ci-room-hud__lock"
        aria-label={locale === "ar" ? "لوحة ولي الأمر" : "Parent dashboard"}
      >
        <img src="/child-islands/hud-lock.png" alt="" />
      </Link>
    </div>
  );
}
