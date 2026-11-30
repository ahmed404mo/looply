"use client";

import { gsap, prefersReducedMotion } from "./gsap";
import { LOOPLY_LOGO_SVG } from "./looply-logo-markup";

const OVERLAY_ID = "lobly-locale-transition";

type TransitionDirection = "ltr" | "rtl";

let active = false;
let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
let exitXPercent = -100;

export function isLocaleTransitionActive(): boolean {
  return active;
}

function buildOverlay(): HTMLDivElement {
  const overlay = document.createElement("div");
  overlay.id = OVERLAY_ID;
  overlay.setAttribute("aria-hidden", "true");

  // The Patternico-style tile, washes and card styling live in globals.css so
  // this file only owns the motion and the element lifecycle.
  const mark = document.createElement("div");
  mark.setAttribute("data-lobly-mark", "true");

  const brand = document.createElement("div");
  brand.setAttribute("data-lobly-logo", "true");
  brand.innerHTML = LOOPLY_LOGO_SVG;

  const tagline = document.createElement("span");
  tagline.textContent = "PLAY · LEARN · SHINE";

  mark.append(brand, tagline);
  overlay.appendChild(mark);
  document.body.appendChild(overlay);
  return overlay;
}

/** Covers the viewport, then hands control back so the navigation can happen. */
export function coverScreen(
  onCovered: () => void,
  direction: TransitionDirection = "ltr",
): void {
  if (typeof document === "undefined") {
    onCovered();
    return;
  }

  if (prefersReducedMotion()) {
    onCovered();
    return;
  }

  if (active) return;
  active = true;

  // Arabic (RTL) sweeps in from the right, English (LTR) from the left.
  // The reveal continues in the same direction instead of bouncing back.
  const enterXPercent = direction === "rtl" ? 100 : -100;
  exitXPercent = -enterXPercent;

  document.getElementById(OVERLAY_ID)?.remove();
  const overlay = buildOverlay();
  const mark = overlay.querySelector<HTMLElement>("[data-lobly-mark]");

  const q = (selector: string) => overlay.querySelectorAll<SVGElement>(selector);
  const badge = q(".lg-badge");
  const loops = q(".lg-inf");
  const letters = q(".lg-letter");
  const tagline = overlay.querySelector<HTMLElement>("[data-lobly-mark] > span");

  // Motion-graphic logo: the panel sweeps in, the badge pops, both infinity
  // loops draw themselves, then the letters rise in. About 1.1s in total,
  // then the page is swapped underneath; transforms and stroke offsets only.
  gsap.set(letters, { opacity: 0, y: 14 });
  gsap.set(badge, { scale: 0.6, transformOrigin: "50% 50%" });
  gsap.set(tagline, { opacity: 0, y: 6 });
  gsap
    .timeline({ onComplete: onCovered })
    .fromTo(
      overlay,
      { xPercent: enterXPercent },
      { xPercent: 0, duration: 0.5, ease: "power3.inOut" },
    )
    .fromTo(
      mark,
      { opacity: 0, scale: 0.9 },
      { opacity: 1, scale: 1, duration: 0.25, ease: "power2.out" },
      "-=0.2",
    )
    .to(badge, { scale: 1, duration: 0.45, ease: "back.out(1.7)" }, "-=0.1")
    .to(loops, { strokeDashoffset: 0, duration: 0.65, ease: "power2.inOut", stagger: 0.12 }, "<0.05")
    .to(letters, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out", stagger: 0.07 }, "-=0.45")
    .to(tagline, { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" }, "-=0.25");

  // Safety net: never leave the screen covered if navigation fails.
  fallbackTimer = setTimeout(() => {
    if (active) revealScreen();
  }, 3000);
}

/** Reveals the new page after the route has changed. */
export function revealScreen(): void {
  if (!active) return;
  active = false;

  if (fallbackTimer) {
    clearTimeout(fallbackTimer);
    fallbackTimer = null;
  }

  const overlay = document.getElementById(OVERLAY_ID);
  if (!overlay) return;

  const mark = overlay.querySelector<HTMLElement>("[data-lobly-mark]");
  gsap
    .timeline({ onComplete: () => overlay.remove() })
    .to(mark, { opacity: 0, scale: 0.92, duration: 0.18, ease: "power2.in" })
    .to(overlay, { xPercent: exitXPercent, duration: 0.55, ease: "power3.inOut" }, "-=0.05");
}
