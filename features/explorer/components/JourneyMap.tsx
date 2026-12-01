"use client";

/* eslint-disable @next/next/no-img-element -- static art sized by CSS */
import LandscapeFrame from "@/features/explorer/components/LandscapeFrame";
import SessionKickout from "@/features/explorer/components/SessionKickout";
import { explorerContent } from "@/features/explorer/content";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import type { Locale } from "@/lib/i18n";
import { ArrowLeft, ArrowRight, Lock, Play, Star } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import "@/styles/journey-map.css";

type Point = { x: number; y: number };

/** Has the child won this game at least once? Each game already records its
 *  wins in its own localStorage save on this origin, so the journey just
 *  reads them — no game changes needed. */
function bakerDone(): boolean {
  try {
    const s = JSON.parse(
      localStorage.getItem("cupcake.levelselect.v1") || "{}",
    ) as { unlocked?: number };
    return (Number.isInteger(s.unlocked) ? (s.unlocked as number) : 1) >= 2;
  } catch {
    return false;
  }
}
function scoopsDone(): boolean {
  try {
    const p = JSON.parse(
      localStorage.getItem("scoops.progress.v1") || "null",
    ) as { levels?: Record<string, { status?: string }> } | null;
    return (
      !!p?.levels &&
      Object.values(p.levels).some((l) => l?.status === "completed")
    );
  } catch {
    return false;
  }
}
function swimDone(): boolean {
  try {
    const p = JSON.parse(
      localStorage.getItem("swim_progress_v5") || "null",
    ) as { stars?: number[] } | null;
    return Array.isArray(p?.stars) && (p.stars[0] || 0) > 0;
  } catch {
    return false;
  }
}

type Station = {
  key: string;
  name: { en: string; ar: string };
  path: string;
  /** The map's star pad this station sits on (stage %). */
  pad: Point;
  /** ROUTE index of the spot the boy walks to when he visits. */
  standIdx: number;
  done: () => boolean;
};

/**
 * The cobblestone ribbon, gate -> bakery -> ice cream -> pool, as stage-%
 * waypoints measured on the 1376x768 artwork. The boy follows it with a
 * smooth spline, so he walks the winding road instead of cutting corners.
 * Each station's stand sits on the road just beside its star pad, so he
 * never covers the station marker.
 */
const ROUTE: Point[] = [
  { x: 24.27, y: 79.3 }, // 0 gate arch
  { x: 28.71, y: 71.35 }, // 1
  { x: 33.07, y: 65.76 }, // 2
  { x: 35.03, y: 61.33 }, // 3 bakery pad
  { x: 40.1, y: 57.6 }, // 4 bakery stand (clear of the medallion)
  { x: 40.7, y: 57.03 }, // 5
  { x: 47.24, y: 60.55 }, // 6 bottom of the S
  { x: 55.23, y: 63.54 }, // 7
  { x: 62.5, y: 61.2 }, // 8
  { x: 67.22, y: 55.34 }, // 9
  { x: 68.31, y: 48.83 }, // 10
  { x: 63.59, y: 43.62 }, // 11
  { x: 59.3, y: 44.2 }, // 12 ice-cream stand (clear of the medallion)
  { x: 52.47, y: 44.66 }, // 13 ice-cream pad
  { x: 46.51, y: 37.76 }, // 14 up the hairpin
  { x: 50.87, y: 35.42 }, // 15 joining the top road
  { x: 61.77, y: 32.81 }, // 16
  { x: 72.67, y: 35.42 }, // 17
  { x: 73.6, y: 35.45 }, // 18 pool stand (clear of the medallion)
  { x: 79.29, y: 35.55 }, // 19 pool pad
];

/** The three games in journey order: the Down island's own game first. */
const STATIONS: Station[] = [
  {
    key: "baker",
    name: { en: "Little Baker", ar: "الخبّاز الصغير" },
    path: "/games/little-baker/index.html",
    pad: { x: 35.03, y: 61.33 },
    standIdx: 4,
    done: bakerDone,
  },
  {
    key: "scoops",
    name: { en: "Scoops & Smiles", ar: "Scoops & Smiles" },
    path: "/games/scoops/index.html",
    pad: { x: 52.47, y: 44.66 },
    standIdx: 12,
    done: scoopsDone,
  },
  {
    key: "swim",
    name: { en: "Swimming Girl", ar: "بنت السباحة" },
    path: "/games/swimming/index.html",
    pad: { x: 79.29, y: 35.55 },
    standIdx: 18,
    done: swimDone,
  },
];

/** The flowery gate at the map's entrance: the boy starts here. */
const GATE_IDX = 0;

const COPY = {
  en: {
    title: "The Game Journey",
    back: "Back",
    locked: "Locked",
    finishFirst: "Finish the previous game first!",
    play: "Play",
    done: "Done",
  },
  ar: {
    title: "رحلة الألعاب",
    back: "رجوع",
    locked: "مقفل",
    finishFirst: "خلّص اللعبة اللي قبلها الأول!",
    play: "العب",
    done: "خلصتها",
  },
} as const;

/**
 * The Down island's game journey: one map, three stations in order.
 * A station opens only when the game before it has been won; the explorer
 * boy glides along the map to the tapped station — one smooth, curved,
 * distance-paced walk with his walk-cycle sprite — then the game opens.
 */
const TURN_MS = 380;

export default function JourneyMap({
  locale,
  childId,
  childName,
  timeLeftMs,
}: {
  locale: Locale;
  childId: string;
  childName: string;
  timeLeftMs: number;
}) {
  const copy = COPY[locale];
  const kickout = explorerContent[locale].play.kickout;
  const rtl = locale === "ar";
  const stage = useRef<HTMLDivElement>(null);
  const boy = useRef<HTMLDivElement>(null);
  const sprite = useRef<HTMLDivElement>(null);
  const boyRouteIdx = useRef<number>(GATE_IDX);
  const walkingRef = useRef(false);
  const autoWalked = useRef(false);
  const lockTimer = useRef<number | undefined>(undefined);
  const [ready, setReady] = useState(false);
  const [doneFlags, setDoneFlags] = useState<boolean[]>([false, false, false]);
  const [atStation, setAtStation] = useState(-1);
  const [walking, setWalking] = useState(false);
  const [lockHint, setLockHint] = useState<number | null>(null);

  const stateOf = useCallback(
    (i: number): "done" | "open" | "locked" => {
      if (doneFlags[i]) return "done";
      if (i === 0 || doneFlags[i - 1]) return "open";
      return "locked";
    },
    [doneFlags],
  );
  const current = doneFlags.findIndex((d) => !d);
  const currentIndex = current === -1 ? STATIONS.length - 1 : current;

  /** Stage % → pixels inside the stage box. */
  const toPixels = useCallback((point: Point) => {
    const node = stage.current;
    if (!node) return { x: 0, y: 0 };
    return {
      x: (point.x / 100) * node.offsetWidth,
      y: (point.y / 100) * node.offsetHeight,
    };
  }, []);

  const park = useCallback(
    (routeIdx: number) => {
      const node = boy.current;
      if (!node) return;
      const px = toPixels(ROUTE[routeIdx]);
      gsap.set(node, { x: px.x, y: px.y });
      boyRouteIdx.current = routeIdx;
    },
    [toPixels],
  );

  /**
   * Face left or right. A real turn (standing still) passes through the
   * front pose, a three-quarter view of him looking at us, instead of
   * flattening the side view to a sliver. The mirror happens while the
   * front pose covers it. Mid-walk heading changes just mirror quickly.
   */
  const faceTo = useCallback((left: boolean, turn: boolean) => {
    const node = boy.current;
    if (!node) return;
    if (node.classList.contains("faces-left") === left) return;
    if (turn && !prefersReducedMotion()) {
      node.classList.remove("is-turning", "turn-left", "turn-right");
      void node.offsetWidth; // restart the animation
      // The strip runs forwards when he turns to his right, backwards when
      // he turns to his left, so it always starts on the pose he is in.
      node.classList.add("is-turning", left ? "turn-left" : "turn-right");
      window.setTimeout(
        () => node.classList.remove("is-turning", "turn-left", "turn-right"),
        TURN_MS,
      );
    }
    node.classList.toggle("faces-left", left);
  }, []);

  /**
   * Arrive and turn to look at the house. Every house sits to the left of
   * the road, so he always looks left when he gets there. He stays planted:
   * no hop or bob, only the turn.
   */
  const settleFacing = useCallback(() => {
    faceTo(true, true);
  }, [faceTo]);

  /**
   * Walk the cobblestone ribbon to a station: a Catmull-Rom spline through
   * the route waypoints, sampled by arc length so the pace stays constant
   * around bends, with a soft start and stop and the walk cycle running.
   */
  const walkTo = useCallback(
    (targetIdx: number, onArrive?: () => void) => {
      const node = boy.current;
      if (!node || walkingRef.current) return;
      const fromIdx = boyRouteIdx.current;
      if (prefersReducedMotion()) {
        park(targetIdx);
        onArrive?.();
        return;
      }
      if (fromIdx === targetIdx) {
        onArrive?.();
        return;
      }
      const step = targetIdx > fromIdx ? 1 : -1;
      const pts: Point[] = [];
      for (let i = fromIdx; i !== targetIdx + step; i += step)
        pts.push(toPixels(ROUTE[i]));

      // Dense Catmull-Rom samples through the waypoints, then walk them by
      // arc length so corners don't speed him up or slow him down.
      const samples: Point[] = [];
      const cr = (p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point => {
        const t2 = t * t;
        const t3 = t2 * t;
        return {
          x:
            0.5 *
            (2 * p1.x +
              (p2.x - p0.x) * t +
              (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
              (3 * p1.x - p0.x - 3 * p2.x + p3.x) * t3),
          y:
            0.5 *
            (2 * p1.y +
              (p2.y - p0.y) * t +
              (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
              (3 * p1.y - p0.y - 3 * p2.y + p3.y) * t3),
        };
      };
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[Math.min(pts.length - 1, i + 2)];
        for (let s = 0; s < 16; s++) samples.push(cr(p0, p1, p2, p3, s / 16));
      }
      samples.push(pts[pts.length - 1]);

      const cum: number[] = [0];
      for (let i = 1; i < samples.length; i++)
        cum.push(
          cum[i - 1] + Math.hypot(samples[i].x - samples[i - 1].x, samples[i].y - samples[i - 1].y),
        );
      const total = cum[cum.length - 1];
      if (total < 4) {
        onArrive?.();
        return;
      }
      const atLength = (len: number): { p: Point; ahead: Point } => {
        let lo = 0;
        let hi = cum.length - 1;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (cum[mid] < len) lo = mid + 1;
          else hi = mid;
        }
        const i = Math.max(1, lo);
        const seg = cum[i] - cum[i - 1] || 1;
        const f = (len - cum[i - 1]) / seg;
        const p = {
          x: samples[i - 1].x + (samples[i].x - samples[i - 1].x) * f,
          y: samples[i - 1].y + (samples[i].y - samples[i - 1].y) * f,
        };
        const j = Math.min(samples.length - 1, i + 2);
        return { p, ahead: samples[j] };
      };

      // Face the way he is about to go first, so the walk starts with a
      // turn on the spot instead of a sideways slide.
      const head = samples[Math.min(samples.length - 1, 3)];
      const goesLeft = head.x < samples[0].x;
      const wasLeft = node.classList.contains("faces-left");
      faceTo(goesLeft, true);
      const turn = !prefersReducedMotion() && wasLeft !== goesLeft ? TURN_MS / 1000 : 0;
      const art = sprite.current;
      if (art && !prefersReducedMotion()) {
        gsap.killTweensOf(art);
        gsap.set(art, { y: 0, rotate: 0 });
      }

      walkingRef.current = true;
      setWalking(true);
      node.classList.add("is-walking");
      const proxy = { t: 0 };
      gsap.to(proxy, {
        t: 1,
        duration: Math.min(5.2, Math.max(1.2, total / 170)),
        ease: "power1.inOut",
        delay: turn,
        overwrite: "auto",
        onUpdate: () => {
          const { p, ahead } = atLength(proxy.t * total);
          gsap.set(node, { x: p.x, y: p.y });
          // Face the way he is actually heading along the road.
          if (Math.abs(ahead.x - p.x) > 1)
            node.classList.toggle("faces-left", ahead.x < p.x);
        },
        onComplete: () => {
          node.classList.remove("is-walking");
          walkingRef.current = false;
          setWalking(false);
          boyRouteIdx.current = targetIdx;
          settleFacing();
          onArrive?.();
        },
      });
    },
    [park, settleFacing, faceTo, toPixels],
  );

  // Read the games' own win records, park the boy at the gate, then let him
  // walk himself to the station he is up to.
  useEffect(() => {
    // Client-only by design: the win records live in localStorage, which
    // the server render cannot see.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDoneFlags(STATIONS.map((s) => s.done()));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || autoWalked.current) return;
    autoWalked.current = true;
    park(GATE_IDX);
    const timer = window.setTimeout(() => {
      walkTo(STATIONS[currentIndex].standIdx, () => setAtStation(currentIndex));
    }, 650);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // Keep the boy planted when the stage resizes (rotation, window changes).
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const observer = new ResizeObserver(() => {
      if (!walkingRef.current) park(boyRouteIdx.current);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [park]);

  const openGame = useCallback(
    (i: number) => {
      const s = STATIONS[i];
      const journey = `/${locale}/journey/${childId}`;
      // A full navigation: the games are static documents, not app routes.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = `${window.location.origin}${s.path}?lang=${locale}&returnTo=${encodeURIComponent(journey)}`;
    },
    [childId, locale],
  );

  const tapStation = (i: number, el: HTMLElement) => {
    if (walking) return;
    if (stateOf(i) === "locked") {
      gsap.fromTo(
        el,
        { x: 0 },
        {
          keyframes: [{ x: -7 }, { x: 7 }, { x: -5 }, { x: 5 }, { x: 0 }],
          duration: 0.4,
          ease: "power1.inOut",
        },
      );
      setLockHint(i);
      window.clearTimeout(lockTimer.current);
      lockTimer.current = window.setTimeout(() => setLockHint(null), 1900);
      return;
    }
    if (atStation === i) {
      // Already here: he stays planted and the game opens.
      window.setTimeout(() => openGame(i), 380);
      return;
    }
    walkTo(STATIONS[i].standIdx, () => {
      setAtStation(i);
      // Long enough for the turn toward the house to land before the game
      // covers the map.
      window.setTimeout(() => openGame(i), 520);
    });
  };

  const BackIcon = rtl ? ArrowRight : ArrowLeft;

  return (
    <LandscapeFrame locale={locale}>
      <section className="jm-page">
        <div className="jm-topbar">
          <Link
            href={`/${locale}/child/${childId}?island=happy`}
            className="jm-back"
            aria-label={copy.back}
          >
            <BackIcon className="size-5" strokeWidth={2.75} />
            <span>{copy.back}</span>
          </Link>
          <h1 className="jm-title">
            {copy.title} · {childName}
          </h1>
          <span className="jm-topspacer" aria-hidden />
        </div>

        <div ref={stage} className="jm-stage">
          <img
            className="jm-map"
            src="/child-islands/journey-map-3.webp"
            alt=""
            draggable={false}
          />

          {STATIONS.map((s, i) => {
            const state = stateOf(i);
            return (
              <div
                key={s.key}
                className={`jm-station${i === STATIONS.length - 1 ? " is-edge" : ""}`}
                style={{ left: `${s.pad.x}%`, top: `${s.pad.y}%` }}
              >
                <button
                  type="button"
                  className={`jm-marker is-${state}${state === "open" && i === currentIndex ? " is-current" : ""}`}
                  aria-label={`${s.name[locale]} — ${
                    state === "locked"
                      ? copy.locked
                      : state === "done"
                        ? copy.done
                        : copy.play
                  }`}
                  aria-disabled={state === "locked"}
                  onClick={(e) => tapStation(i, e.currentTarget)}
                >
                  {state === "done" ? (
                    <Star
                      className="size-5"
                      strokeWidth={2.5}
                      fill="currentColor"
                      aria-hidden
                    />
                  ) : state === "locked" ? (
                    <Lock className="size-5" strokeWidth={2.75} aria-hidden />
                  ) : (
                    <Play className="size-5" fill="currentColor" aria-hidden />
                  )}
                </button>
                {lockHint === i && (
                  <span className="jm-lockhint" role="status">
                    <Lock className="size-4" strokeWidth={2.75} />
                    {copy.finishFirst}
                  </span>
                )}
              </div>
            );
          })}

          {/* The explorer boy: GSAP owns the wrapper's x/y; the inner
              element owns the stand-on-point offset and the walk cycle. */}
          <div ref={boy} className="jm-boy" aria-hidden>
            <div className="jm-boy-inner">
              {/* The turn strip lives on its own element: GSAP owns the
                  sprite's transform (bob, lean), and the strip is drawn art,
                  not a mirror, so nothing has to scale -1. */}
              <div className="jm-boy-flip">
                <div ref={sprite} className="jm-boy-sprite" />
              </div>
              <div className="jm-boy-turn" />
            </div>
          </div>
        </div>

        <SessionKickout
          locale={locale}
          childId={childId}
          timeLeftMs={timeLeftMs}
          message={kickout}
        />
      </section>
    </LandscapeFrame>
  );
}
