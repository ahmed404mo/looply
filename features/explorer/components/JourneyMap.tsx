"use client";

/* eslint-disable @next/next/no-img-element -- static art sized by CSS */
import LandscapeFrame from "@/features/explorer/components/LandscapeFrame";
import SessionKickout from "@/features/explorer/components/SessionKickout";
import { explorerContent } from "@/features/explorer/content";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import type { Locale } from "@/lib/i18n";
import { ArrowLeft, ArrowRight, Lock, Star } from "lucide-react";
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
  icon: string;
  path: string;
  /** Medallion centre on the map's star pad (stage %). */
  pad: Point;
  /** Where the boy plants his feet when he visits (stage %). */
  stand: Point;
  /** object-position for the round icon crop, when the art needs it. */
  iconPos?: string;
  done: () => boolean;
};

/** The three games in journey order: the Down island's own game first. */
const STATIONS: Station[] = [
  {
    key: "baker",
    name: { en: "Little Baker", ar: "الخبّاز الصغير" },
    icon: "/games/little-baker/level_select/assets/cupcake_pink.webp",
    path: "/games/little-baker/index.html",
    pad: { x: 40.5, y: 61 },
    stand: { x: 31.5, y: 66 },
    done: bakerDone,
  },
  {
    key: "scoops",
    name: { en: "Scoops & Smiles", ar: "Scoops & Smiles" },
    icon: "/games/scoops/assets/boy.webp",
    path: "/games/scoops/index.html",
    pad: { x: 62, y: 35 },
    stand: { x: 53, y: 40.5 },
    done: scoopsDone,
  },
  {
    key: "swim",
    name: { en: "Swimming Girl", ar: "بنت السباحة" },
    icon: "/games/swimming/assets/hd/swim_0.png",
    // The frame is a wide action shot; the round crop centres her face.
    iconPos: "78% 32%",
    path: "/games/swimming/index.html",
    pad: { x: 93.5, y: 49.5 },
    stand: { x: 84, y: 55 },
    done: swimDone,
  },
];

/** The flowery gate at the map's entrance: the boy starts here. */
const GATE: Point = { x: 24, y: 82 };

const COPY = {
  en: {
    title: "The Game Journey",
    back: "Back",
    locked: "Locked",
    finishFirst: "Finish the game before it first!",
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
  const boyPos = useRef<Point>(GATE);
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
    (point: Point) => {
      const node = boy.current;
      if (!node) return;
      const px = toPixels(point);
      gsap.set(node, { x: px.x, y: px.y });
      boyPos.current = point;
    },
    [toPixels],
  );

  /** One smooth curved glide to a point: a gentle arc, soft start and stop,
   *  constant-ish pace from the distance, the walk cycle running meanwhile. */
  const walkTo = useCallback(
    (target: Point, onArrive?: () => void) => {
      const node = boy.current;
      if (!node || walkingRef.current) return;
      const from = boyPos.current;
      if (prefersReducedMotion()) {
        park(target);
        onArrive?.();
        return;
      }
      const a = toPixels(from);
      const b = toPixels(target);
      const distance = Math.hypot(b.x - a.x, b.y - a.y);
      if (distance < 4) {
        onArrive?.();
        return;
      }
      // Quadratic arc: the control point lifts off the straight line so the
      // walk feels like a path, not a slide.
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const lift = Math.min(90, distance * 0.16);
      const ctrl = { x: mid.x, y: mid.y - lift };
      const at = (t: number) => ({
        x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * ctrl.x + t * t * b.x,
        y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * ctrl.y + t * t * b.y,
      });
      walkingRef.current = true;
      setWalking(true);
      node.classList.add("is-walking");
      node.classList.toggle("faces-left", b.x < a.x);
      const proxy = { t: 0 };
      gsap.to(proxy, {
        t: 1,
        duration: Math.min(3.4, Math.max(1.2, distance / 170)),
        ease: "power1.inOut",
        overwrite: "auto",
        onUpdate: () => {
          const p = at(proxy.t);
          gsap.set(node, { x: p.x, y: p.y });
          // Face the way he is actually heading along the curve.
          const ahead = at(Math.min(1, proxy.t + 0.02));
          if (Math.abs(ahead.x - p.x) > 1)
            node.classList.toggle("faces-left", ahead.x < p.x);
        },
        onComplete: () => {
          node.classList.remove("is-walking");
          walkingRef.current = false;
          setWalking(false);
          boyPos.current = target;
          onArrive?.();
        },
      });
    },
    [park, toPixels],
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
    park(GATE);
    const target = STATIONS[currentIndex].stand;
    const timer = window.setTimeout(() => {
      walkTo(target, () => setAtStation(currentIndex));
    }, 650);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // Keep the boy planted when the stage resizes (rotation, window changes).
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const observer = new ResizeObserver(() => {
      if (!walkingRef.current) park(boyPos.current);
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
      // Already here: a happy hop, then into the game.
      const inner = boy.current?.firstElementChild;
      if (inner && !prefersReducedMotion())
        gsap.to(inner, {
          y: -14,
          duration: 0.16,
          yoyo: true,
          repeat: 1,
          ease: "power2.out",
        });
      window.setTimeout(() => openGame(i), 380);
      return;
    }
    walkTo(STATIONS[i].stand, () => {
      setAtStation(i);
      window.setTimeout(() => openGame(i), 320);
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
            src="/child-islands/journey-map-2.webp"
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
                  className={`jm-medallion is-${state}${state === "open" && i === currentIndex ? " is-current" : ""}`}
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
                  <img
                    src={s.icon}
                    alt=""
                    draggable={false}
                    style={s.iconPos ? { objectPosition: s.iconPos } : undefined}
                  />
                  <span className="jm-num" aria-hidden>
                    {i + 1}
                  </span>
                  {state === "done" && (
                    <span className="jm-badge is-star" aria-hidden>
                      <Star className="size-4" strokeWidth={2.5} fill="currentColor" />
                    </span>
                  )}
                  {state === "locked" && (
                    <span className="jm-badge is-lock" aria-hidden>
                      <Lock className="size-4" strokeWidth={2.75} />
                    </span>
                  )}
                </button>
                <span className="jm-name">{s.name[locale]}</span>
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
              <div className="jm-boy-sprite" />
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
