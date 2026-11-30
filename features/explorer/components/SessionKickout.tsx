"use client";

import type { Locale } from "@/lib/i18n";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Ends the visit at the exact remaining time, with no visible countdown. */
export default function SessionKickout({
  locale,
  childId,
  timeLeftMs,
  message,
}: {
  locale: Locale;
  childId: string;
  timeLeftMs: number;
  message: string;
}) {
  const router = useRouter();

  useEffect(() => {
    const timer = window.setTimeout(
      () => router.push(`/${locale}/play/${childId}/cooldown`),
      Math.max(0, timeLeftMs),
    );
    return () => window.clearTimeout(timer);
  }, [locale, childId, timeLeftMs, router]);

  return (
    <p role="status" aria-live="polite" className="sr-only">
      {message}
    </p>
  );
}
