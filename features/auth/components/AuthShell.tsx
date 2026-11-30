"use client";

import SiteFooter from "@/components/layout/SiteFooter";
import SiteNav from "@/features/landing/components/SiteNav";
import type { Locale } from "@/lib/i18n";
import type { ReactNode } from "react";

/**
 * The Figma auth shell shared by registration and sign-in: the illustrated
 * navbar, the sand body, the island welcome panel and the footer are identical
 * on both screens. Only the card passed as `children` differs.
 */
export default function AuthShell({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  return (
    <div className="lobly-register">
      {/* ── Navigation — the exact navbar used by the landing page ─────── */}
      <SiteNav locale={locale} slim />

      {/* ── Auth body ──────────────────────────────────────────────────── */}
      <section className="lr-body">
        <div className="lr-sky" aria-hidden>
          <div className="lr-sky__img" />
          <div className="lr-sky__veil" />
        </div>
        <div className="lr-body__inner">
          {children}

        </div>
      </section>

      {/* ── Footer — shared with every public page ─────────────────────── */}
      <SiteFooter locale={locale} />
    </div>
  );
}
