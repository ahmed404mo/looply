/* eslint-disable @next/next/no-img-element -- static SVG logo */
import FlairHover from "@/components/interactions/FlairHover";
import type { Locale } from "@/lib/i18n";
import Link from "next/link";

/** The child area is a quiet room: just the logo (it opens the landing page,
 * never the parent dashboard). Each child page has its own in-page Back. */
export default function ChildHeader({ locale }: { locale: Locale }) {
  return (
    <header
      data-child-header
      className="mx-auto flex w-full max-w-[1100px] items-center justify-start px-4 py-5 sm:px-6"
    >
      <Link
        href={`/${locale}?from=logo`}
        className="group relative inline-flex min-h-10 items-center rounded-full px-2 outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#7B2FE0]"
        aria-label="Looply"
      >
        <FlairHover color="#FFFFFF" />
        <img src="/brand/looply-logo.svg" alt="" className="relative" style={{ height: 48, width: "auto" }} />
      </Link>
    </header>
  );
}
