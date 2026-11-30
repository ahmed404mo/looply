"use client";

/* eslint-disable @next/next/no-img-element -- static Figma assets sized by CSS */
import {
  ISLAND_NAMES,
  ebookPath,
  explorerContent,
} from "@/features/explorer/content";
import type { Locale } from "@/lib/i18n";
import { Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import LandscapeFrame from "@/features/explorer/components/LandscapeFrame";
import IslandPlate from "@/features/explorer/components/IslandPlate";
import RoomHud from "@/features/explorer/components/RoomHud";
import SessionKickout from "@/features/explorer/components/SessionKickout";

import "@/styles/choose-island.css";

type IslandKey = "happy" | "flash" | "blue";

const ISLANDS = {
  happy: {
    art: "/child-islands/happy.webp",
    bg: "/child-islands/room-happy-bg.jpg",
    back: "/child-islands/back.png",
    games: [
      "/child-islands/happy-game-1.webp",
      "/child-islands/happy-game-2.webp",
      "/child-islands/happy-game-3.webp",
    ],
    gamePath: "/games/little-baker/index.html",
    ratios: [1.0061, 1.0245, 0.9071],
    bottom: "11vh",
    contentIndex: 2,
  },
  flash: {
    art: "/child-islands/flash.webp",
    bg: "/child-islands/room-flash-bg.jpg",
    back: "/child-islands/back.png",
    games: [
      "/child-islands/flash-game-1.webp",
      "/child-islands/flash-game-2.webp",
      "/child-islands/flash-game-3.webp",
    ],
    gamePath: "/games/scoops/index.html",
    ratios: [1.1029, 1.0702, 1.0812],
    bottom: "24vh",
    contentIndex: 0,
  },
  blue: {
    art: "/child-islands/blue.webp",
    bg: "/child-islands/room-blue-bg.jpg",
    back: "/child-islands/back.png",
    games: [
      "/child-islands/blue-game-1.webp",
      "/child-islands/blue-game-2.webp",
      "/child-islands/blue-game-3.webp",
    ],
    gamePath: "/games/swimming/index.html",
    ratios: [0.839, 0.8417, 0.6678],
    bottom: "12vh",
    contentIndex: 1,
  },
} as const satisfies Record<
  IslandKey,
  {
    art: string;
    bg: string;
    back: string;
    games: readonly string[];
    gamePath: string;
    ratios: readonly number[];
    bottom: string;
    contentIndex: number;
  }
>;

// The app's island order everywhere (content.ts): ADHD = Flash, Autism = Blue,
// Down syndrome = Happy.
const ORDER: readonly IslandKey[] = ["flash", "blue", "happy"];

/** Only the Down island (Happy) is finished, so it is the only one a child can
 *  travel to. The other two stay visible but locked: no room, no tiles. */
const OPEN_ISLANDS: readonly IslandKey[] = ["happy"];
const isOpenIsland = (key: IslandKey) => OPEN_ISLANDS.includes(key);

// Chip labels follow each island's tile ART order (happy's art is video-first).
const TAGS: Record<IslandKey, readonly [string, string, string]> = {
  happy: ["Watch & learn", "Games", "Stories"],
  flash: ["Games", "Watch & learn", "Stories"],
  blue: ["Watch & learn", "Games", "Stories"],
};
const TAGS_AR: Record<IslandKey, readonly [string, string, string]> = {
  happy: ["شاهد وتعلّم", "ألعاب", "قصص"],
  flash: ["ألعاب", "شاهد وتعلّم", "قصص"],
  blue: ["شاهد وتعلّم", "ألعاب", "قصص"],
};

/**
 * The child's island picker, ported from the "Choose your island (2)" design.
 * The three islands are the whole page; opening one reveals its full-bleed room
 * with the original HUD/back art and three links to that island's e-book.
 */
export default function ChooseIsland({
  locale,
  childId,
  initialIsland,
  childName,
  tokens,
  energy,
  mapSeen,
  timeLeftMs,
  progressByIsland,
}: {
  locale: Locale;
  childId: string;
  /** Island to open straight away (arriving from the map). */
  initialIsland?: string;
  childName: string;
  tokens: number;
  energy: number;
  /** Stored on the child: the map has already played once. */
  mapSeen: boolean;
  /** Remaining play time today, shown live in the room HUD. */
  timeLeftMs: number;
  /** Milestone flags per island, keyed by the stored island name. */
  progressByIsland: Record<
    string,
    { video: boolean; story: boolean; game: boolean }
  >;
}) {
  const router = useRouter();
  useEffect(() => {
    // Remember the selected explorer so returning parents land straight in.
    document.cookie = `looply_last_child=${encodeURIComponent(childId)}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  }, [childId]);

  const [active, setActive] = useState<IslandKey | null>(
    ORDER.find((key) => key === initialIsland && isOpenIsland(key)) ?? null,
  );
  const [video, setVideo] = useState<string | null>(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoIsland, setVideoIsland] = useState<IslandKey | null>(null);
  // Live copy of the milestone flags: finishing the room video unlocks the
  // story tile immediately, without waiting for a page reload.
  const [progress, setProgress] = useState(progressByIsland);

  /** Step 1 of the island order: a finished video unlocks the story. */
  const handleVideoEnded = async () => {
    if (!videoIsland) return;
    const islandName = ISLAND_NAMES[ISLANDS[videoIsland].contentIndex];
    try {
      const res = await fetch("/api/island-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ childId, islandName }),
      });
      if (res.ok) {
        const flags = (await res.json()) as {
          video: boolean;
          story: boolean;
          game: boolean;
        };
        setProgress((prev) => ({ ...prev, [islandName]: flags }));
      }
    } catch {
      // Offline or expired session: the server flags win on next load.
    }
  };
  // Arriving from the map (client navigation) can reuse a cached render of
  // this page, so also read the island straight from the address bar.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("island");
    const key = ORDER.find((k) => k === wanted);
    if (key) setActive(key); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);
  /** First time only: walk the stones to the chosen island, then open it. */
  const openIsland = (key: IslandKey) => {
    if (mapSeen) setActive(key);
    else router.push(`/${locale}/map/${childId}?island=${key}`);
  };
  const boyRef = useRef<HTMLDivElement>(null);
  const foxRef = useRef<HTMLDivElement>(null);

  // Polished idle life: random, eased, with follow-through. Nothing loops mechanically.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const boy = boyRef.current;
    const fox = foxRef.current;
    if (!boy || !fox) return;
    const timers: number[] = [];
    // Calm-down (r40): the idle life is delightful on arrival but constant
    // motion competes with reading and play, especially for ADHD explorers.
    // After 12s without any interaction the bursts space out 4x, and they
    // never fire while the tab is hidden.
    let lastInteract = performance.now();
    const markInteract = () => {
      lastInteract = performance.now();
    };
    window.addEventListener("pointerdown", markInteract, { passive: true });
    window.addEventListener("keydown", markInteract);
    window.addEventListener("touchstart", markInteract, { passive: true });
    const calmFactor = () => (performance.now() - lastInteract > 12000 ? 4 : 1);
    const later = (fn: () => void, ms: number) => {
      timers.push(
        window.setTimeout(() => {
          if (document.hidden) {
            later(fn, 3000);
            return;
          }
          fn();
        }, ms * calmFactor()),
      );
    };
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    let alive = true;

    // Boy: layered idle. A gentle container lean (CSS) plus breathing body,
    // an occasional head tilt, backpack sway, and a blink that swaps the head.
    const bHead = boy.querySelector<HTMLElement>(".ci-boy__head");
    const bBlinkHead = boy.querySelector<HTMLElement>(".ci-boy__head-blink");
    const bPack = boy.querySelector<HTMLElement>(".ci-boy__backpack");
    const bTilt = () => {
      if (!alive || !bHead) return;
      const a = rand(-4, 4);
      const frames = [
        { transform: "rotate(0deg)" },
        { transform: `rotate(${a}deg)`, offset: 0.4 },
        { transform: `rotate(${a}deg)`, offset: 0.7 },
        { transform: "rotate(0deg)" },
      ];
      const opts = { duration: rand(2600, 3600), easing: "ease-in-out" };
      bHead.animate(frames, opts);
      bBlinkHead?.animate(frames, opts);
      later(bTilt, rand(3500, 7000));
    };
    later(bTilt, 2200);
    const bSway = () => {
      if (!alive || !bPack) return;
      const a = rand(-3, 3);
      bPack.animate(
        [
          { transform: "rotate(0deg)" },
          { transform: `rotate(${a}deg)`, offset: 0.5 },
          { transform: "rotate(0deg)" },
        ],
        { duration: rand(2400, 3400), easing: "ease-in-out" },
      );
      later(bSway, rand(3000, 6000));
    };
    later(bSway, 1500);

    // Boy: an occasional blink, cross-fading to the closed-eyes head and back.
    const blink = () => {
      if (!alive || !bBlinkHead) return;
      bBlinkHead.animate(
        [
          { opacity: 0 },
          { opacity: 1, offset: 0.38 },
          { opacity: 1, offset: 0.62 },
          { opacity: 0 },
        ],
        { duration: 340, easing: "ease-in-out" },
      );
      later(blink, rand(3500, 7000));
    };
    later(blink, 3200);

    // Fox: tail wag bursts with decaying swing.
    const tail = fox.querySelector<HTMLElement>(".ci-fox__tail");
    const wag = () => {
      if (!alive || !tail) return;
      const a = rand(5, 8); // painted tail stays clean up to +8deg
      tail.animate(
        [
          { transform: "rotate(0deg)" },
          { transform: `rotate(${a}deg)` },
          { transform: `rotate(${-a * 0.7}deg)` },
          { transform: `rotate(${a * 0.45}deg)` },
          { transform: `rotate(${-a * 0.25}deg)` },
          { transform: "rotate(0deg)" },
        ],
        { duration: rand(1500, 2000), easing: "ease-in-out" },
      );
      later(wag, rand(2800, 5200));
    };
    later(wag, 1200);

    // Fox: small head tilt, and an ear flick now and then.
    const head = fox.querySelector<HTMLElement>(".ci-fox__head");
    const tilt = () => {
      if (!alive || !head) return;
      const a = rand(-2.2, 2.2);
      head.animate(
        [{ transform: "rotate(0deg)" }, { transform: `rotate(${a}deg)`, offset: 0.4 }, { transform: `rotate(${a}deg)`, offset: 0.7 }, { transform: "rotate(0deg)" }],
        { duration: rand(2600, 3600), easing: "ease-in-out" },
      );
      later(tilt, rand(3500, 7000));
    };
    later(tilt, 2000);
    const earRight = fox.querySelector<HTMLElement>(".ci-fox__ear-right");
    const earLeft = fox.querySelector<HTMLElement>(".ci-fox__ear-left");
    // Painted ears stay clean up to about +/-5deg.
    const flick = () => {
      if (!alive || !earRight) return;
      earRight.animate(
        [{ transform: "rotate(0deg)" }, { transform: "rotate(5deg)", offset: 0.25 }, { transform: "rotate(-2deg)", offset: 0.55 }, { transform: "rotate(0deg)" }],
        { duration: 520, easing: "ease-out" },
      );
      later(flick, rand(4000, 9000));
    };
    later(flick, 3000);
    const twitch = () => {
      if (!alive || !earLeft) return;
      earLeft.animate(
        [{ transform: "rotate(0deg)" }, { transform: "rotate(-4deg)", offset: 0.3 }, { transform: "rotate(0deg)" }],
        { duration: 420, easing: "ease-out" },
      );
      later(twitch, rand(6000, 12000));
    };
    later(twitch, 4500);
    return () => {
      alive = false;
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener("pointerdown", markInteract);
      window.removeEventListener("keydown", markInteract);
      window.removeEventListener("touchstart", markInteract);
    };
  }, []);

  const copy = explorerContent[locale];

  useEffect(() => {
    if (!active) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [active]);

  const label = (key: IslandKey) => copy.islandNames[ISLANDS[key].contentIndex];

  return (
    <LandscapeFrame locale={locale}>
    <div className="choose-island">
      <Link
        href={`/${locale}/dashboard`}
        className="ci-back ci-back--parent"
        aria-label={
          locale === "ar"
            ? "الرجوع لداش ولي الأمر"
            : "Back to parent dashboard"
        }
      >
        <img src="/child-islands/back.png" alt="" />
      </Link>

      <main className="ci-stage">
        <h1 className="sr-only">
          {locale === "ar" ? "اختار جزيرتك" : "Choose your island"}
        </h1>

        <p className="ci-status">
          <span>{childName}</span>
          <span aria-hidden>·</span>
          <span>⭐ {tokens}</span>
          <span aria-hidden>·</span>
          <span>⚡ {energy}</span>
        </p>

        {ORDER.map((key) => {
          const locked = !isOpenIsland(key);
          return (
            <button
              key={key}
              type="button"
              className={`ci-isle ci-${key}${locked ? " is-locked" : ""}`}
              onClick={() => {
                if (locked) return;
                openIsland(key);
              }}
              disabled={locked}
              aria-disabled={locked}
              aria-label={
                locked
                  ? `${label(key)} — ${locale === "ar" ? "مقفل" : "Locked"}`
                  : label(key)
              }
            >
              <img className="ci-art" src={ISLANDS[key].art} alt="" />
              <IslandPlate
                name={copy.islandNames[ISLANDS[key].contentIndex]}
                arabic={locale === "ar"}
              />
              {locked && (
                <span className="ci-lock ci-isle-lock" aria-hidden>
                  <Lock className="size-5" strokeWidth={2.5} />
                  {locale === "ar" ? "مقفل" : "Locked"}
                </span>
              )}
            </button>
          );
        })}

      </main>

      <div className="ci-corner" aria-hidden>
        <img className="ci-grass" src="/child-islands/grass.webp" alt="" />
        <div className="ci-fox" ref={foxRef}>
          {/* Real painted layers, stacking bottom to top (was: clip-path
              regions of one flat sprite). Rotation clamps from the art
              pass: tail +/-8deg, head/ears +/-5deg. */}
          <img className="ci-fox__tail" src="/child-islands/fox-tail.webp" alt="" />
          <img className="ci-fox__base" src="/child-islands/fox-body.webp" alt="" />
          <img className="ci-fox__head" src="/child-islands/fox-head.webp" alt="" />
          <img className="ci-fox__ear-left" src="/child-islands/fox-ear-left.webp" alt="" />
          <img className="ci-fox__ear-right" src="/child-islands/fox-ear-right.webp" alt="" />
        </div>
        <div className="ci-boy" ref={boyRef}>
          <img className="ci-boy__backpack" src="/child-islands/boy-backpack.webp" alt="" />
          <img className="ci-boy__body" src="/child-islands/boy-body.webp" alt="" />
          <img className="ci-boy__head" src="/child-islands/boy-head.webp" alt="" />
          <img className="ci-boy__head-blink" src="/child-islands/boy-head-blink.webp" alt="" />
        </div>
      </div>


      {ORDER.filter((key) => key === active).map((key) => {
        const island = ISLANDS[key];
        const islandName = ISLAND_NAMES[island.contentIndex];

        return (
          <div key={key} className="ci-room-wrap">
          <section
            className="ci-room is-open"
            aria-label={label(key)}
          >
            <img className="ci-bg" src={island.bg} alt="" />
            <RoomHud
              locale={locale}
              timeLeftMs={timeLeftMs}
              stars={(() => {
                const flags = progress[islandName] ?? {
                  video: false,
                  story: false,
                  game: false,
                };
                return [flags.video, flags.story, flags.game] as const;
              })()}
            />

            <button
              type="button"
              className="ci-back"
              onClick={() => setActive(null)}
              aria-label={locale === "ar" ? "الرجوع للجزر" : "Back to islands"}
            >
              <img src={island.back} alt="" />
            </button>

            <div className="ci-row" style={{ bottom: island.bottom }}>
              {island.games
                .map((game, index) => ({ game, index }))
                .sort((a, b) => {
                  // Display order is always the step order — video, story,
                  // game — whatever order the island's art files use. In
                  // RTL the first tile sits at the right, where reading
                  // starts, so the sequence reads correctly in both locales.
                  const rank = (i: number) =>
                    i === TAGS[key].indexOf("Watch & learn")
                      ? 0
                      : i === TAGS[key].indexOf("Stories")
                        ? 1
                        : 2;
                  return rank(a.index) - rank(b.index);
                })
                .map(({ game, index }) => {
                // Island order is video -> story -> game, keyed by each
                // tile's own label so the art order can differ per island:
                // the story stays locked until the video is finished, and
                // the game stays locked until the story is finished. A
                // locked tile never navigates anywhere.
                const flags = progress[islandName] ?? {
                  video: false,
                  story: false,
                  game: false,
                };
                const kind =
                  index === TAGS[key].indexOf("Watch & learn")
                    ? "video"
                    : index === TAGS[key].indexOf("Games")
                      ? "game"
                      : "story";
                const locked =
                  (kind === "story" && !flags.video) ||
                  (kind === "game" && !flags.story) ||
                  // The intro video exists for the Down island only.
                  (kind === "video" && key !== "happy");
                // Every island's tiles carry a live label in the site font,
                // one language per locale. Happy sits on baked cloud plates,
                // Blue on its name plates (baked text removed from the art),
                // Flash directly on the art with a stronger glow.
                const tag = (
                  <span
                    className={`ci-cloud-label ci-cloud-label-${key}-${index}`}
                  >
                    {(locale === "ar" ? TAGS_AR[key] : TAGS[key])[index]}
                  </span>
                );
                const tile = (
                  <>
                    <img
                      src={game}
                      alt=""
                      ref={(img) => {
                        if (img?.complete && img.naturalWidth > 0)
                          img.parentElement?.setAttribute("data-ready", "true");
                      }}
                      onLoad={(e) =>
                        e.currentTarget.parentElement?.setAttribute("data-ready", "true")
                      }
                    />
                    {tag}
                    {locked && (
                      <span className="ci-lock" aria-hidden>
                        <Lock className="size-5" strokeWidth={2.5} />
                        {locale === "ar" ? "مقفل" : "Locked"}
                      </span>
                    )}
                  </>
                );
                const style = { "--ar": island.ratios[index] } as CSSProperties;
                const tileLabel = `${label(key)} ${index + 1}`;
                if (locked)
                  return (
                    <button
                      key={game}
                      type="button"
                      disabled
                      className="ci-game is-locked"
                      style={style}
                      aria-label={`${tileLabel} — ${locale === "ar" ? "مقفل" : "Locked"}`}
                    >
                      {tile}
                    </button>
                  );
                if (kind === "video")
                  return (
                    <button
                      key={game}
                      type="button"
                      className="ci-game"
                      style={style}
                      aria-label={tileLabel}
                      onClick={() => {
                        setVideoIsland(key);
                        setVideoLoading(true);
                        setVideo(`/videos/happy-intro-${locale}.mp4`);
                      }}
                    >
                      {tile}
                    </button>
                  );
                if (kind === "game")
                  // The Down island's games live on the journey map: its
                  // tile opens the map, and the three games are its
                  // stations. Other islands keep the direct game link.
                  return key === "happy" ? (
                    <Link
                      key={game}
                      href={`/${locale}/journey/${childId}`}
                      className="ci-game"
                      style={style}
                      aria-label={tileLabel}
                    >
                      {tile}
                    </Link>
                  ) : (
                    <a
                      key={game}
                      href={`${island.gamePath}?lang=${locale}&returnTo=${encodeURIComponent(`/${locale}/child/${childId}`)}`}
                      className="ci-game"
                      style={style}
                      aria-label={tileLabel}
                    >
                      {tile}
                    </a>
                  );
                return (
                  <Link
                    key={game}
                    href={ebookPath(locale, islandName, childId)}
                    className="ci-game"
                    style={style}
                    aria-label={tileLabel}
                  >
                    {tile}
                  </Link>
                );
                })}
            </div>
          </section>
          </div>
        );
      })}

      <SessionKickout
        locale={locale}
        childId={childId}
        timeLeftMs={timeLeftMs}
        message={copy.play.kickout}
      />

      {video && (
        <div
          className="ci-video-overlay"
          role="dialog"
          aria-label={locale === "ar" ? "فيديو الجزيرة" : "Island video"}
          onClick={() => setVideo(null)}
        >
          <video
            src={video}
            controls
            autoPlay
            playsInline
            onEnded={handleVideoEnded}
            onCanPlay={() => setVideoLoading(false)}
            onPlaying={() => setVideoLoading(false)}
            onWaiting={() => setVideoLoading(true)}
            onClick={(e) => e.stopPropagation()}
          />
          {videoLoading && (
            <div className="ci-video-loading" role="status" aria-label={locale === "ar" ? "جاري التحميل" : "Loading"}>
              <span className="ci-spinner" aria-hidden />
            </div>
          )}
          <button
            type="button"
            className="ci-video-close"
            onClick={() => setVideo(null)}
            aria-label={locale === "ar" ? "إغلاق" : "Close"}
          >
            ×
          </button>
        </div>
      )}
    </div>
    </LandscapeFrame>
  );
}
