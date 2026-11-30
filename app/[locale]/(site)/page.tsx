import SiteFooter from "@/components/layout/SiteFooter";
import LandingEnhancements from "@/features/landing/components/LandingEnhancements";
import { LANDING_HTML } from "@/features/landing/components/landing-html";
import SiteNav from "@/features/landing/components/SiteNav";
import { isLocale, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import prisma from "@/lib/prisma";
import { homeForRole } from "@/features/auth/roles";
import { authOptions } from "@/server/auth/options";
import { getServerSession } from "next-auth";
import { cookies, headers } from "next/headers";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";

import "@/styles/landing.css";
import "@/styles/site-nav.css";

type HomeProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ from?: string }>;
};

export async function generateMetadata({ params }: HomeProps): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? buildMetadata({ locale, path: "/" }) : {};
}

/**
 * Replaces each element's English copy with its `data-ar` sibling. All of the
 * translatable nodes in Claude's export contain plain text only, so this stays
 * a deterministic server-side pass (no language flash on first paint).
 */
function localize(html: string, locale: Locale): string {
  if (locale !== "ar") return html.replace(/\sdata-ar="[^"]*"/g, "");

  return html
    .replace(
      /(<[^>]*\sdata-ar="([^"]*)"[^>]*>)([^<]*)(<\/)/g,
      (_match, open: string, arabic: string, _english: string, close: string) =>
        `${open}${arabic}${close}`,
    )
    .replace(/\sdata-ar="[^"]*"/g, "");
}

/**
 * Content never opens straight from the public landing. Every content link
 * (book covers, chapter chips, island play buttons, game cards, watch and
 * plan cards) leads to the parent dashboard when signed in, and to
 * registration when signed out. Section chips (#games/#watch/#stories) are
 * in-page navigation, not content, so they keep scrolling.
 */
function gateContentLinks(html: string, target: string): string {
  return html
    .replace(/href="\/__LOCALE__\/book[^"]*"/g, `href="${target}"`)
    .replace(/href="#register-required"/g, `href="${target}"`)
    .replace(/href="#games"( aria-label="Play )/g, `href="${target}"$1`);
}

export default async function HomePage({ params, searchParams }: HomeProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { from } = await searchParams;

  // Signed-in parents go straight back into the app: to the explorer they
  // used last when that child is still theirs, otherwise the dashboard.
  // Arriving from a logo click (?from=logo) is the one exception: the logo
  // always shows the landing itself, even when signed in. Opening the
  // site fresh (no marker) keeps the straight-into-the-app behaviour.
  await connection();
  const session = await getServerSession(authOptions);
  if (session?.user?.id && from !== "logo") {
    const lastChildId = (await cookies()).get("looply_last_child")?.value;
    if (lastChildId) {
      const owned = await prisma.child.findFirst({
        where: { id: lastChildId, parentId: session.user.id },
        select: { id: true },
      });
      if (owned) redirect(`/${locale}/child/${owned.id}`);
    }
    redirect(homeForRole(session.user.role ?? "PARENT", locale));
  }

  const contentTarget = session?.user?.id
    ? homeForRole(session.user.role ?? "PARENT", locale)
    : `/${locale}/register`;

  return (
    <>
      <SiteNav locale={locale} />
      <div
        className="lobly-landing"
        dangerouslySetInnerHTML={{
          __html: localize(
            gateContentLinks(LANDING_HTML, contentTarget).replace(
              /__LOCALE__/g,
              locale,
            ),
            locale,
          ),
        }}
      />
      <SiteFooter locale={locale} />
      <LandingEnhancements />
    </>
  );
}
