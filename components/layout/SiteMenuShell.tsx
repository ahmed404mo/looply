"use client";

import type { ReactNode } from "react";
import OrientationUnlock from "./OrientationUnlock";

/**
 * Client shell for the public site. Every (site) page renders its own navbar:
 * the landing, registration and sign-in screens share the Figma `SiteNav`,
 * and get-started uses it too. No second navbar lives in this shell, and no
 * top padding is reserved for a fixed bar any more.
 */
export default function SiteMenuShell({
  children,
}: {
  locale: "en" | "ar";
  children: ReactNode;
}) {
  return (
    <main className="relative w-full flex-1">
      <OrientationUnlock />
      {children}
    </main>
  );
}
