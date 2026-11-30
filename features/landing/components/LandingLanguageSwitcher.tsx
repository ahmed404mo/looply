"use client";

import ScribbleFillButton from "@/components/interactions/ScribbleFillButton";
import type { Locale } from "@/lib/i18n";
import {
  coverScreen,
  isLocaleTransitionActive,
  revealScreen,
} from "@/lib/locale-transition";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type MouseEvent } from "react";

/** The site's own EN / عربي switcher, dropped into the landing nav slot.
 *  The two options share one cream track and one orchid thumb, so the control
 *  reads as a single slider instead of two unrelated buttons. */
export default function LandingLanguageSwitcher({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const router = useRouter();
  const target = locale === "en" ? "ar" : "en";
  const switchUrl = pathname.replace(`/${locale}`, `/${target}`);

  useEffect(() => {
    if (isLocaleTransitionActive()) revealScreen();
  }, [pathname]);

  const handleSwitch =
    (next: Locale) => (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      if (next === locale || isLocaleTransitionActive()) return;
      coverScreen(() => router.push(switchUrl), next === "ar" ? "rtl" : "ltr");
    };

  const option = (next: Locale, label: string) => {
    const active = next === locale;
    return (
      <ScribbleFillButton
        href={active ? "#" : switchUrl}
        onClick={handleSwitch(next)}
        aria-current={active ? "true" : undefined}
        dir={next === "ar" ? "rtl" : "ltr"}
        lang={next}
        color={active ? "#FFFFFF" : "#7B2FE0"}
        plate="transparent"
        ink={active ? "#FFFFFF" : "#12315C"}
        duration={0.42}
        className={`landing-locale__pill font-cairo ${active ? "is-active" : "is-idle"}`}
      >
        {label}
      </ScribbleFillButton>
    );
  };

  return (
    <div
      className="landing-locale"
      data-active={locale}
      role="group"
      aria-label={locale === "en" ? "Language" : "اللغة"}
    >
      {option("en", "EN")}
      {option("ar", "عربي")}
    </div>
  );
}
