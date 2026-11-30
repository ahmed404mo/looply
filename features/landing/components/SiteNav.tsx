"use client";

/* eslint-disable @next/next/no-img-element -- static SVG logo */

import NavLogo from "@/features/landing/components/NavLogo";
import DripButton from "@/components/interactions/DripButton";
import ScribbleFillButton from "@/components/interactions/ScribbleFillButton";
import type { Locale } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import LandingLanguageSwitcher from "./LandingLanguageSwitcher";
import { NAV_TABS } from "./nav-tabs";

/**
 * The single navbar for the whole public site. Both the landing page and the
 * registration screen render this exact component, so their logo, tabs,
 * language switcher and sign-in button stay identical at every breakpoint.
 */
export default function SiteNav({ locale, slim = false }: { locale: Locale; slim?: boolean }) {
  const [active, setActive] = useState<string | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);

  /* Highlight the tab whose section is currently under the reading line. */
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      let current: string | null = null;
      for (const tab of NAV_TABS) {
        const el = document.getElementById(tab.id);
        if (el && el.getBoundingClientRect().top <= line) current = tab.id;
      }
      const last = NAV_TABS[NAV_TABS.length - 1];
      const lastEl = document.getElementById(last.id);
      if (current === last.id && lastEl && lastEl.getBoundingClientRect().bottom < line) current = null;
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  /* On phones the tab strip scrolls sideways: keep the active tab in view. */
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip || !active) return;
    const el = strip.querySelector<HTMLElement>(`a[href$="#${active}"]`);
    if (!el || strip.scrollWidth <= strip.clientWidth) return;
    const target = el.offsetLeft - (strip.clientWidth - el.offsetWidth) / 2;
    strip.scrollTo({ left: target, behavior: "smooth" });
  }, [active]);

  return (
    <nav className={slim ? "site-nav site-nav--slim" : "site-nav"} aria-label={locale === "ar" ? "التنقل" : "Main navigation"}>
      <Link href={`/${locale}?from=logo`} className="site-nav__logo">
        <NavLogo />
        <small>PLAY · LEARN · SHINE</small>
      </Link>

      <div className="site-nav__tabs" ref={stripRef}>
        <div className="site-nav__tabs-inner">
          {NAV_TABS.map((tab) => (
            <DripButton
              key={tab.id}
              href={`/${locale}#${tab.id}`}
              className={active === tab.id ? "tab on" : "tab"}
              aria-current={active === tab.id ? "true" : undefined}
              plate={tab.plate}
              color={tab.color}
              hoverPlate={tab.plate}
              textColor={tab.textColor}
              hoverTextColor={tab.textColor}
              dripDelay={0.15}
              radius={12}
              drips={3}
              length={36}
              duration={0.7}
            >
              { }
              <img src={tab.image} alt="" />
              <span>{locale === "ar" ? tab.ar : tab.en}</span>
            </DripButton>
          ))}
        </div>
      </div>

      <div className="site-nav__actions">
        <div className="site-nav__lang">
          <LandingLanguageSwitcher locale={locale} />
        </div>
        <ScribbleFillButton
          href={`/${locale}/login`}
          className="site-nav__btn"
          plate="#7b2fe0"
          color="#ffffff"
          ink="#ffffff"
        >
          {locale === "ar" ? "تسجيل الدخول" : "Sign in"}
        </ScribbleFillButton>
      </div>
    </nav>
  );
}
