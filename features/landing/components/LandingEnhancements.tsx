"use client";

import { useEffect } from "react";

const SCRIBBLE =
  "M0 22C0 22 7 3.5 15.8 5 26 6.8 6.4 21 13 29 23.4 40.6 29.8-7.4 42.8 1.6 53.6 9 27.8 26.4 38.2 34.4 51.2 44 58.4-7.4 67.4 6 72.4 13.6 58.4 30 67.4 30 71 30 75 20 75 20";
const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * The static export ships plain `.btn` anchors. This adds the same marker-fill
 * the site's ScribbleFillButton uses; landing.css handles the white marker and
 * flips the label to orchid on hover so the copy stays legible.
 *
 * Navigation (logo, tabs, language and sign-in) now lives in the shared
 * `SiteNav`, so there is no portal work left here.
 */
export default function LandingEnhancements() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".lobly-landing");
    if (!root) return;

    const scribbles: {
      host: HTMLElement;
      label: HTMLSpanElement;
      svg: SVGSVGElement;
    }[] = [];

    root.querySelectorAll<HTMLElement>(".btn").forEach((host) => {
      if (host.querySelector(".btn-scribble")) return;

      const label = document.createElement("span");
      label.className = "btn-label";
      while (host.firstChild) label.appendChild(host.firstChild);
      host.appendChild(label);

      const svg = document.createElementNS(SVG_NS, "svg");
      svg.setAttribute("class", "btn-scribble");
      svg.setAttribute("viewBox", "0 0 75 36");
      svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
      svg.setAttribute("fill", "none");
      svg.setAttribute("aria-hidden", "true");

      const path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("class", "btn-scribble-path");
      path.setAttribute("d", SCRIBBLE);
      path.setAttribute("pathLength", "1");
      path.setAttribute("stroke-dasharray", "1 2");
      svg.appendChild(path);

      host.appendChild(svg);
      scribbles.push({ host, label, svg });
    });

    return () => {
      scribbles.forEach(({ host, label, svg }) => {
        svg.remove();
        while (label.firstChild) host.appendChild(label.firstChild);
        label.remove();
      });
    };
  }, []);

  return null;
}
