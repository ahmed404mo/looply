/* eslint-disable @next/next/no-img-element -- static SVG logo */
import FlairHover from "@/components/interactions/FlairHover";
import type { Locale } from "@/lib/i18n";
import Link from "next/link";

/** The child area is a quiet room: no site menu, just a way back. */
export default function ChildHeader({
  locale,
  label,
  href = `/${locale}/dashboard`,
}: {
  locale: Locale;
  label: string;
  href?: string;
}) {
  return (
    <header
      data-child-header
      className="mx-auto flex w-full max-w-[1100px] items-center justify-between px-4 py-5 sm:px-6"
    >
      <Link
        href={`/${locale}?from=logo`}
        className="group relative inline-flex min-h-10 items-center rounded-full px-2 outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#7B2FE0]"
        aria-label="Looply"
      >
        <FlairHover color="#FFFFFF" />
        <img src="/brand/looply-logo.svg" alt="" className="relative" style={{ height: 48, width: "auto" }} />
      </Link>
      <Link
        href={href}
        className="group relative inline-flex min-h-10 items-center rounded-full bg-white px-4 text-[13px] font-bold text-[#5B1FB0] shadow-[0_6px_18px_-12px_rgba(123,47,224,0.5)] outline-offset-4 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#7B2FE0] motion-reduce:transition-none sm:px-5"
      >
        <FlairHover color="#FFFFFF" />
        <span className="relative group-hover:text-[#5B1FB0]">
          {label}
        </span>
      </Link>
    </header>
  );
}
