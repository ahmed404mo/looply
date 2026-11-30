"use client";

/* eslint-disable @next/next/no-img-element -- static art sized by CSS */
import { markMapSeen } from "@/features/explorer/server/actions";
import { explorerContent } from "@/features/explorer/content";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import type { Locale } from "@/lib/i18n";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import LandscapeFrame from "@/features/explorer/components/LandscapeFrame";

import "@/styles/stepping-map.css";

type Point = { x: number; y: number };

const STONES: Point[] = [
  { x: 17, y: 68 },
  { x: 38, y: 48 },
  { x: 58, y: 68 },
];
const ISLAND: Point = { x: 80, y: 36 };
/** Where the boy plants his feet on the island grass, not the art centre. */
const BOY_END: Point = { x: 77.5, y: 42.5 };
const POINTS = [...STONES, BOY_END];

/**
 * The way to the island: the explorer boy walks the stepping stones.
 * Movement is one continuous, distance-proportional glide with a gentle
 * waddle — no jumps or cuts — and the same boy idles on every screen he
 * appears on. Reduced motion swaps the walk for an instant settle.
 */
export default function SteppingStonesMap({
  locale,
  childId,
  childName,
  island,
}: {
  locale: Locale;
  childId: string;
  childName: string;
  /** Island picked on the previous screen; it opens on arrival. */
  island?: string;
}) {
  const copy = explorerContent[locale].map;
  const rtl = locale === "ar";
  const router = useRouter();
  const stage = useRef<HTMLDivElement>(null);
  const boy = useRef<HTMLDivElement>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [walking, setWalking] = useState(false);
  const page = useRef<HTMLElement>(null);
  const [bridges, setBridges] = useState<
    { x: number; y: number; w: number; a: number }[]
  >([]);

  const destination = island
    ? `/${locale}/child/${childId}?island=${encodeURIComponent(island)}`
    : `/${locale}/child/${childId}`;

  // The map plays once per child: the server redirects later visits, and the
  // first play is recorded on the child in the database.
  useEffect(() => {
    if (page.current) page.current.style.visibility = "visible";
    void markMapSeen(childId, locale).catch(() => {
      /* offline: the map simply plays again next time */
    });
  }, [childId, locale]);

  const mirror = useCallback((x: number) => (rtl ? 100 - x : x), [rtl]);

  /** Percentage waypoint → pixel position inside the stage. */
  const toPixels = useCallback((point: Point) => {
    const node = stage.current;
    if (!node) return { x: 0, y: 0 };
    // offset sizes ignore the CSS rotation used by the landscape fallback
    const box = { width: node.offsetWidth, height: node.offsetHeight };
    return {
      x: (mirror(point.x) / 100) * box.width,
      y: (point.y / 100) * box.height,
    };
  }, [mirror]);

  /** Park the boy exactly on a waypoint, no motion. */
  const park = useCallback(
    (index: number) => {
      const node = boy.current;
      if (!node) return;
      const target = toPixels(POINTS[Math.min(index, POINTS.length - 1)]);
      gsap.set(node, { x: target.x, y: target.y });
    },
    [toPixels],
  );

  /** One smooth hop to the next waypoint; the CSS class adds the waddle. */
  const walkTo = useCallback(
    (index: number) => {
      const node = boy.current;
      if (!node || walking) return;
      const from = toPixels(POINTS[Math.min(currentStep, POINTS.length - 1)]);
      const to = toPixels(POINTS[Math.min(index, POINTS.length - 1)]);
      const distance = Math.hypot(to.x - from.x, to.y - from.y);

      if (prefersReducedMotion()) {
        park(index);
        setCurrentStep(index);
        return;
      }

      setWalking(true);
      node.classList.add("is-walking");
      // Sprite faces right; flip only when he heads left.
      node.classList.toggle("faces-left", to.x < from.x);
      // Constant pace: duration follows distance so the walk never lurches.
      const duration = Math.min(3, Math.max(1.4, distance / 150));
      gsap.to(node, {
        x: to.x,
        y: to.y,
        duration,
        ease: "none",
        overwrite: "auto",
        onComplete: () => {
          node.classList.remove("is-walking");
          setWalking(false);
          setCurrentStep(index);
        },
      });
    },
    [currentStep, park, toPixels, walking],
  );

  // Initial placement + keep the boy on his stone when the stage resizes.
  useGSAP(
    () => {
      park(currentStep);
      const node = stage.current;
      if (!node) return;
      const observer = new ResizeObserver(() => park(currentStep));
      observer.observe(node);
      return () => observer.disconnect();
    },
    { scope: stage, dependencies: [rtl] },
  );

  // Lay a plank bridge along each hop (re-measured on resize / RTL).
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const lay = () => {
      setBridges(
        POINTS.slice(0, -1).map((from, i) => {
          const a = toPixels(from);
          const b = toPixels(POINTS[i + 1]);
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          return {
            x: (a.x + b.x) / 2,
            y: (a.y + b.y) / 2,
            w: len * (i === POINTS.length - 2 ? 1.04 : 0.92),
            a: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
          };
        }),
      );
    };
    lay();
    const observer = new ResizeObserver(lay);
    observer.observe(node);
    return () => observer.disconnect();
  }, [toPixels]);

  const arrived = currentStep === STONES.length;

  // First entry plays itself (r43): the boy hops the stones on his own —
  // no tapping needed. Each hop starts shortly after the previous one
  // lands. Tapping a stone still works; it just takes over the pace,
  // because changing the step clears and re-arms this timer.
  useEffect(() => {
    if (walking || arrived) return;
    const timer = window.setTimeout(
      () => walkTo(currentStep + 1),
      currentStep === 0 ? 900 : 550,
    );
    return () => window.clearTimeout(timer);
  }, [walking, arrived, currentStep, walkTo]);

  useEffect(() => {
    if (!arrived) return;
    const timer = window.setTimeout(() => {
      router.push(destination);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [arrived, destination, router]);

  return (
    <LandscapeFrame locale={locale}>
    <section ref={page} className="sm-page" style={{ visibility: "hidden" }}>
      <div className="sm-head">
        <p className={`sm-eyebrow ${rtl ? "" : "tracking-[0.2em]"}`}>
          {copy.eyebrow}
        </p>
        <h1 className={`sm-title ${rtl ? "" : "tracking-tight"}`}>
          {copy.title}
        </h1>
        <p className="sm-sub">
          {childName} — {copy.subtitle}
        </p>
      </div>

      <div ref={stage} className="sm-stage">

        {/* Destination island */}
        <div
          className="sm-island"
          style={{
            left: `${mirror(ISLAND.x)}%`,
            top: `${ISLAND.y}%`,
          }}
        >
          <img src="/explorer-kidz/home/step-island-purple.png" alt="" />
        </div>

        {/* Wooden plank bridges between the stones */}
        {bridges.map((b, i) => (
          <div
            key={i}
            className="sm-bridge"
            style={{
              left: b.x,
              top: b.y,
              width: b.w,
              transform: `translate(-50%, -52%) rotate(${Math.abs(b.a) > 90 ? b.a + 180 : b.a}deg)`,
            }}
          >
            <img src="/explorer-kidz/map/bridge.webp" alt="" />
          </div>
        ))}

        {/* Stepping stones */}
        {STONES.map((stone, index) => {
          const active = index === currentStep && !arrived;
          const done = index < currentStep;
          return (
            <button
              key={index}
              type="button"
              disabled={!active || walking}
              onClick={() => walkTo(index + 1)}
              aria-label={`${copy.step} ${index + 1}: ${copy.steps[index]}`}
              aria-current={active ? "step" : undefined}
              className={`sm-stone${active ? " is-active" : ""}${done ? " is-done" : ""}`}
              style={{ left: `${mirror(stone.x)}%`, top: `${stone.y}%` }}
            >
              <img src={`/explorer-kidz/map/stone-${index + 1}.png`} alt="" />
              {done && (
                <svg className="sm-check" viewBox="0 0 24 24" aria-hidden>
                  <path d="M12 1.5l3 7 7.5.6-5.7 4.9 1.8 7.4L12 17.5 5.4 21.4l1.8-7.4L1.5 9.1 9 8.5z" />
                </svg>
              )}
              <span className="sm-label">{copy.steps[index]}</span>
            </button>
          );
        })}

        {/* The explorer boy: parked on his stone, walks on click */}
        <div ref={boy} className="sm-boy" data-arrived={arrived} aria-hidden>
          <div className="sm-boy-inner">
            <div className="sm-boy-sprite" />
            <div className="sm-boy-idle" />
          </div>
        </div>

        {arrived && (
          <div className="sm-arrived">
            <p role="status" className="sm-arrived-chip">
              {copy.arriving}
            </p>
          </div>
        )}
      </div>
    </section>
    </LandscapeFrame>
  );
}
