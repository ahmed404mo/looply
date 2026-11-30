/* eslint-disable @next/next/no-img-element -- static SVG logo */
import { explorerContent } from "@/features/explorer/content";
import type { Locale } from "@/lib/i18n";
import FlairHover from "@/components/interactions/FlairHover";
import Link from "next/link";
import SignOutButton from "./SignOutButton";

export default function DashboardHeader({
  locale,
  name,
  isAdmin,
}: {
  locale: Locale;
  name: string;
  isAdmin: boolean;
}) {
  const copy = explorerContent[locale].dashboard;

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 rounded-[28px] bg-white px-5 py-4 shadow-card sm:px-7">
      <Link
        href={`/${locale}`}
        className="group relative inline-flex min-h-10 items-center rounded-full px-2 outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#7B2FE0]"
        aria-label="Looply"
      >
        <FlairHover color="#FFFFFF" />
        <img src="/brand/looply-logo.svg" alt="" className="relative" style={{ height: 48, width: "auto" }} />
      </Link>

      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        {isAdmin && (
          <Link
            href={`/${locale}/admin`}
            className="group relative inline-flex min-h-10 items-center rounded-full bg-[#FFF0B3] px-4 text-[13px] font-bold text-[#5B1FB0] outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#7B2FE0] motion-reduce:transition-none sm:px-5"
          >
            <FlairHover color="#FFFFFF" />
            <span className="relative group-hover:text-[#5B1FB0]">
              {copy.adminLink}
            </span>
          </Link>
        )}
        <span className="hidden text-[13px] font-semibold text-[#625575] sm:block">
          {name}
        </span>
        <SignOutButton locale={locale} label={copy.signOut} />
      </div>
    </header>
  );
}
