"use client";

import {
  coverScreen,
  isLocaleTransitionActive,
  revealScreen,
} from "@/lib/locale-transition";
import FlairHover from "@/components/interactions/FlairHover";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";

/**
 * Site navbar: identity, language switcher, and account action.
 * Uses consistent FlairHover interactions with clean brand colors and guaranteed
 * text visibility on hover.
 */
export default function Navbar({
  locale,
  hidden = false,
}: {
  locale: "en" | "ar";
  /** The Figma landing page draws its own navigation, so ours only stays in
   *  the DOM to keep the shell stable — never on screen. */
  hidden?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const fontClass = locale === "ar" ? "font-cairo" : "font-poppins";

  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Toggle between English and Arabic URLs
  const toggleLocale = locale === "en" ? "ar" : "en";
  const switchUrl = pathname.replace(`/${locale}`, `/${toggleLocale}`);

  // The locale switch remounts this navbar, but the transition state lives in
  // a module — so the new instance reveals the screen once its route commits.
  useEffect(() => {
    if (isLocaleTransitionActive()) revealScreen();
  }, [pathname]);

  const handleLocaleSwitch =
    (targetLocale: "en" | "ar") => (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      if (targetLocale === locale) return;
      coverScreen(
        () => router.push(switchUrl),
        toggleLocale === "ar" ? "rtl" : "ltr",
      );
    };

  return (
    <nav
      dir="ltr"
      className={`fixed top-[12px] left-1/2 z-[110] flex h-[68px] w-[min(1392px,calc(100%-1.5rem))] -translate-x-1/2 flex-row items-center gap-2 rounded-[34px] px-2.5 transition-[background-color,box-shadow,opacity] duration-300 max-[359px]:gap-1 max-[359px]:px-2 sm:top-[16px] sm:h-[80px] sm:w-[min(1392px,calc(100%-2rem))] sm:gap-4 sm:rounded-[40px] sm:px-6 ${
        hidden ? "pointer-events-none opacity-0 [&_*]:pointer-events-none" : ""
      } ${
        scrolled
          ? "bg-white shadow-[0_10px_30px_-18px_rgba(48,33,79,0.28)]"
          : "bg-white"
      }`}
    >
      {/* Brand: Looply */}
      <Link
        href={`/${locale}`}
        dir="ltr"
        style={{
          fontFamily:
            "var(--poppins), var(--cairo), ui-sans-serif, system-ui, sans-serif",
        }}
        className="flex-none text-[18px] leading-[26px] font-bold text-[#563396] transition-opacity duration-300 ease-out hover:opacity-90 sm:text-[24px] sm:leading-[35px] lg:text-[28px]"
      >
        Looply
      </Link>

      {/* Spacer pushes the actions to the end on every screen */}
      <div className="flex-1" />

      {/* Right-hand actions: language toggle + login */}
      <div className="ms-auto flex flex-none items-center gap-2 max-[359px]:gap-1 sm:gap-4">
        {/* Compact language toggle on phones */}
        <Link
          href={switchUrl}
          onClick={handleLocaleSwitch(toggleLocale)}
          aria-label={
            locale === "en" ? "Switch to Arabic" : "التبديل إلى الإنجليزية"
          }
          className={`group relative flex h-12 min-w-[52px] flex-none items-center justify-center rounded-full bg-[#EEE8F8] px-2 text-[15px] font-bold text-[#30214F] outline-offset-2 transition-colors hover:text-[#563396] focus-visible:outline-2 focus-visible:outline-[#6441A4] max-[359px]:min-w-[46px] max-[359px]:px-1 sm:hidden ${
            locale === "en" ? "font-cairo" : "font-poppins"
          }`}
        >
          <FlairHover color="#FFFFFF" />
          <span className="relative z-10">
            {locale === "en" ? "عربي" : "EN"}
          </span>
        </Link>

        {/* Full EN / عربي switch above `sm` */}
        <div className="hidden h-14 w-[168px] flex-none flex-row items-center overflow-hidden rounded-full bg-[#EEE8F8] p-1 sm:flex">
          <Link
            href={locale === "en" ? "#" : switchUrl}
            onClick={handleLocaleSwitch("en")}
            aria-current={locale === "en" ? "true" : undefined}
            className={`group relative flex h-12 w-[84px] flex-row items-center justify-center rounded-full px-4 text-center ${fontClass} text-[20px] font-bold outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#6441A4] ${
              locale === "en"
                ? "bg-[#6441A4] text-white shadow-sm"
                : "bg-transparent text-[#30214F] hover:text-[#563396]"
            }`}
          >
            {locale !== "en" && <FlairHover color="#FFFFFF" />}
            <span className="relative z-10">EN</span>
          </Link>
          <Link
            href={locale === "ar" ? "#" : switchUrl}
            onClick={handleLocaleSwitch("ar")}
            aria-current={locale === "ar" ? "true" : undefined}
            className={`group relative flex h-12 w-[84px] flex-row items-center justify-center rounded-full px-4 text-center font-cairo text-[20px] font-bold outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#6441A4] ${
              locale === "ar"
                ? "bg-[#6441A4] text-white shadow-sm"
                : "bg-transparent text-[#30214F] hover:text-[#563396]"
            }`}
          >
            {locale !== "ar" && <FlairHover color="#FFFFFF" />}
            <span className="relative z-10">عربي</span>
          </Link>
        </div>

        {/* Login Button — primary CTA with guaranteed text visibility on hover */}
        <Link
          href={`/${locale}/login`}
          className={`group relative flex h-12 min-w-[84px] flex-none flex-row items-center justify-center rounded-full bg-[#6441A4] px-3 text-center ${fontClass} text-[16px] font-bold outline-offset-2 transition-all duration-200 hover:shadow-[0_8px_24px_-6px_rgba(100,65,164,0.5)] focus-visible:outline-2 focus-visible:outline-[#6441A4] max-[359px]:min-w-[64px] max-[359px]:px-2 sm:min-w-[112px] sm:px-4 sm:text-[20px]`}
        >
          <FlairHover color="#FFFFFF" />
          <span className="relative z-10 font-bold text-white transition-colors duration-150 group-hover:text-[#563396]">
            {locale === "en" ? "Login" : "دخول"}
          </span>
        </Link>
      </div>
    </nav>
  );
}
