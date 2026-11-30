"use client";

import { useEffect } from "react";

/**
 * Hands the screen back to the phone outside the child journey. The island
 * screens lock the orientation to landscape (or rotate with CSS) and keep
 * that state while the child moves between them; arriving anywhere this
 * component is mounted — the dashboards, the public site — releases any
 * orientation lock and fullscreen the journey left behind.
 */
export default function OrientationUnlock() {
  useEffect(() => {
    try {
      screen.orientation?.unlock?.();
    } catch {
      /* not locked */
    }
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
  }, []);
  return null;
}
