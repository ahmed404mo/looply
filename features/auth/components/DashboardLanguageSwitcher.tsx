"use client";

import DashboardScribble from "@/features/auth/components/DashboardScribble";
import type { Locale } from "@/lib/i18n";
import {
  coverScreen,
  isLocaleTransitionActive,
  revealScreen,
} from "@/lib/locale-transition";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type MouseEvent } from "react";

/**
 * The dashboard's EN / عربي toggle. It keeps the same island-cover transition
 * and the site's original marker-scribble hover, so switching language inside
 * the dashboard never feels like a different app.
 */
export default function DashboardLanguageSwitcher({ locale }: { locale: Locale }) {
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
      <a
        key={next}
        href={active ? "#" : switchUrl}
        hrefLang={next}
        lang={next}
        aria-current={active ? "true" : undefined}
        dir={next === "ar" ? "rtl" : "ltr"}
        onClick={handleSwitch(next)}
        className={active ? "on" : undefined}
      >
        <DashboardScribble color={active ? "#FFFFFF" : "#7B2FE0"} />
        <span>{label}</span>
      </a>
    );
  };

  return (
    <span
      className="dash-locale"
      role="group"
      aria-label={locale === "en" ? "Language" : "اللغة"}
    >
      {option("en", "EN")}
      {option("ar", "عربي")}
    </span>
  );
}
