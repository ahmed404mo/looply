/* eslint-disable @next/next/no-img-element -- static SVG logo */
import { explorerContent } from "@/features/explorer/content";
import type { Locale } from "@/lib/i18n";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import DashboardLanguageSwitcher from "./DashboardLanguageSwitcher";
import DashboardNav, { type DashboardNavItem } from "./DashboardNav";
import DashboardSignOut from "./DashboardSignOut";
import OrientationUnlock from "@/components/layout/OrientationUnlock";
import { dashboardIcon } from "./dashboard-icons";

/* A faithful, class-for-class port of exporting/style.css. The shell owns
   only the three chrome layers: background, sidebar and header.
   Pages render their own content inside <main class="L-main">. */

export default function DashboardShell({
  locale,
  section,
  name,
  explorerNames = [],
  explorers,
  selectedExplorerId,
  children,
}: {
  locale: Locale;
  section: "parent" | "admin";
  name: string;
  explorerNames?: string[];
  /** Parent header switcher: real links that re-render the page per child. */
  explorers?: { id: string; name: string }[];
  selectedExplorerId?: string;
  children: ReactNode;
}) {
  const copy = explorerContent[locale];
  const isParent = section === "parent";
  const parentDesign = copy.dashboard.design;
  const adminDesign = copy.admin.design;
  const navLabel = isParent ? parentDesign.navLabel : adminDesign.navLabel;
  const path = isParent ? "dashboard" : "admin";
  const currentPath = `/${locale}/${path}`;

  const nav: DashboardNavItem[] = isParent
    ? [
        { id: "home", label: parentDesign.nav.home, href: `${currentPath}#dash-home`, icon: "home" },
        { id: "children", label: parentDesign.nav.children, href: `${currentPath}#dash-children`, icon: "users" },
        { id: "progress", label: parentDesign.nav.progress, href: `${currentPath}#dash-progress`, icon: "chart" },
        { id: "settings", label: parentDesign.nav.settings, href: `${currentPath}#dash-settings`, icon: "gear" },
      ]
    : [
        { id: "overview", label: adminDesign.nav.overview, href: `${currentPath}#dash-home`, icon: "home" },
        { id: "reports", label: adminDesign.nav.reports, href: `${currentPath}#dash-stats`, icon: "chart" },
        { id: "content", label: adminDesign.nav.content, href: `${currentPath}#dash-explorers`, icon: "book" },
        { id: "families", label: adminDesign.nav.families, href: `${currentPath}#dash-families`, icon: "users" },
        { id: "roles", label: adminDesign.nav.roles, href: `${currentPath}#dash-roles`, icon: "shield" },
        // The #dash-support card is the live activity feed ("Around
        // Looply"), not a support inbox — label it as what it is.
        { id: "support", label: adminDesign.statesTitle, href: `${currentPath}#dash-support`, icon: "chat" },
      ];

  const activeId = isParent ? "home" : "overview";
  const sidecard = isParent ? (
    <div
      className="sidecard"
      style={{ "--img": "url('/dashboard/stars.webp')" } as CSSProperties}
    >
      <h3>{parentDesign.sidecardTitle}</h3>
      <p>{parentDesign.sidecardText}</p>
    </div>
  ) : (
    <div className="sidecard fox">
      { }
      <img src="/dashboard/fox.webp" alt="" />
      <h3>{copy.admin.sidecardTitle}</h3>
      <p>{copy.admin.sidecardText}</p>
    </div>
  );

  const languageToggle = <DashboardLanguageSwitcher locale={locale} />;

  const bell = (
    <span className="pill icon-btn" aria-hidden>
      {dashboardIcon("bell")}
    </span>
  );

  const header = isParent ? (
    <header className="L-top" data-layer="header">
      <div>
        <h2 style={{ fontSize: 24 }}>
          {parentDesign.greeting}
          {locale === "ar" ? "، " : ", "}
          {name}!
        </h2>
        <p className="sub" style={{ margin: 0 }}>{parentDesign.greetingSub}</p>
      </div>
      <div className="row">
        <span className="row">
          {(explorers ?? explorerNames.map((n) => ({ id: n, name: n }))).map(
            (explorer) =>
              explorers ? (
                <Link
                  key={explorer.id}
                  href={`${currentPath}?child=${encodeURIComponent(explorer.id)}`}
                  className={`pill${explorer.id === selectedExplorerId ? " on" : ""}`}
                  style={{ padding: "9px 12px" }}
                  aria-current={explorer.id === selectedExplorerId ? "true" : undefined}
                >
                  {explorer.name}
                </Link>
              ) : (
                <span
                  key={explorer.id}
                  className="pill"
                  style={{ padding: "9px 12px" }}
                >
                  {explorer.name}
                </span>
              ),
          )}
        </span>
        {languageToggle}
      </div>
    </header>
  ) : (
    <header className="L-top" data-layer="header">
      <div className="search">{adminDesign.search}</div>
      <div className="row">
        {bell}
        {languageToggle}
      </div>
    </header>
  );

  return (
    <div className="dashboard-shell">
      <OrientationUnlock />
      <section className="screen on">
        <div className="L-bg" />
        <aside className="L-nav" data-layer="sidebar">
          <Link
            href={`/${locale}?from=logo`}
            className="logo"
            aria-label="Looply"
            style={{ display: "block", textDecoration: "none" }}
          >
            <img src="/brand/looply-logo.svg" alt="Looply" style={{ height: 52, width: "auto", display: "block" }} />
            <small>PLAY · LEARN · SHINE</small>
          </Link>
          <p
            className="eyebrow"
            style={{ color: "var(--mute)", margin: "26px 0 12px" }}
          >
            {isParent ? copy.dashboard.space : copy.admin.space}
          </p>
          <DashboardNav
            items={nav}
            defaultActiveId={activeId}
            navLabel={navLabel}
          />
          {sidecard}
          <p style={{ fontSize: 12, marginTop: 20, fontWeight: 800 }}>{name}</p>
          <div style={{ marginTop: 14 }}>
            <DashboardSignOut locale={locale} label={copy.dashboard.signOut} />
          </div>
        </aside>

        {header}

        {(
          <div className="dash-mobile-top">
            <Link href={`/${locale}?from=logo`} aria-label="Looply">
              <img src="/brand/looply-logo.svg" alt="Looply" style={{ height: 34, width: "auto", display: "block" }} />
            </Link>
            <span className="row" style={{ gap: 8 }}>
              {languageToggle}
              <DashboardSignOut locale={locale} label={copy.dashboard.signOut} />
            </span>
          </div>
        )}

        <main className="L-main" data-layer="content" id="dash-mobile">
          {children}
        </main>

        {(
          <nav className="dash-mobile-nav" aria-label={navLabel}>
            {nav.slice(0, 5).map((item) => (
              <a key={item.id} href={item.href}>
                {dashboardIcon(item.icon)}
                <span>{item.label}</span>
              </a>
            ))}
          </nav>
        )}
      </section>
    </div>
  );
}
