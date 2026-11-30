import { Zap } from "lucide-react";
import DashboardShell from "@/features/auth/components/DashboardShell";
import { RoleForm } from "@/features/admin/components/AdminActionForms";
import { explorerContent } from "@/features/explorer/content";
import type { Locale } from "@/lib/i18n";
import Link from "next/link";

import "@/styles/dashboards.css";
import "@/styles/admin.css";

export type AdminOverviewData = {
  userName: string;
  stats: {
    families: number;
    explorers: number;
    playSessions: number;
    newSignups: number;
    previousSignups: number;
    avgMinutes: number;
    disabled: number;
    noKids: number;
  };
  weeklySignups: { label: string; value: number }[];
  paths: { normal: number; special: number };
  users: {
    id: string;
    name: string;
    email: string;
    role: string;
    disabledAt: Date | null;
    createdAt: Date;
    _count: { children: number };
  }[];
  children: {
    id: string;
    name: string;
    path: string;
    tokens: number;
    energy: number;
    createdAt: Date;
    parent: { name: string };
  }[];
  admins: { id: string; name: string; email: string; createdAt: Date }[];
};

/** Simple admin home: key numbers, what needs attention, then the lists. */
export default function AdminOverview({
  locale,
  data,
  query,
  withKids,
}: {
  locale: Locale;
  data: AdminOverviewData;
  query: string;
  withKids: boolean;
}) {
  const copy = explorerContent[locale].admin;
  const t = copy.overview;
  const { stats, weeklySignups, paths, users, children, admins } = data;
  const fmt = new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US");
  const dateFormat = new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", {
    day: "2-digit",
    month: "short",
  });
  const formatDate = (value: Date) => dateFormat.format(value);

  const delta = stats.previousSignups
    ? Math.round(
        ((stats.newSignups - stats.previousSignups) / stats.previousSignups) * 100,
      )
    : 0;

  const cards = [
    { label: t.parents, value: fmt.format(stats.families), note: "" },
    { label: t.children, value: fmt.format(stats.explorers), note: "" },
    {
      label: t.newWeek,
      value: fmt.format(stats.newSignups),
      note: stats.previousSignups
        ? `${delta >= 0 ? "↑" : "↓"} ${fmt.format(Math.abs(delta))}% · ${t.newWeekNote}`
        : t.newWeekNote,
    },
    {
      label: t.sessions,
      value: fmt.format(stats.playSessions),
      note: t.avgNote.replace("{n}", fmt.format(stats.avgMinutes)),
    },
  ];

  const attention = [
    stats.disabled > 0 ? t.disabled.replace("{n}", fmt.format(stats.disabled)) : null,
    stats.noKids > 0 ? t.noKids.replace("{n}", fmt.format(stats.noKids)) : null,
  ].filter((item): item is string => Boolean(item));

  const maxSignups = Math.max(1, ...weeklySignups.map((row) => row.value));
  const chartPoints = weeklySignups
    .map((row, index) => {
      const x = 10 + index * (370 / Math.max(1, weeklySignups.length - 1));
      const y = 160 - (row.value / maxSignups) * 120;
      return `${x},${y}`;
    })
    .join(" ");
  const chartArea = `${chartPoints} 380,190 10,190`;

  const pathTotal = paths.normal + paths.special || 1;
  const normalPercent = Math.round((paths.normal / pathTotal) * 100);
  const donutBackground =
    paths.special === 0
      ? "#7B2FE0 0 100%"
      : `#7B2FE0 0 ${normalPercent}%, #639C91 0`;

  const base = `/${locale}/admin`;

  return (
    <DashboardShell locale={locale} section="admin" name={data.userName}>
      <div className="adm" id="dash-home">
        <header className="adm-head">
          <h1>{t.title}</h1>
          <p className="sub">{t.subtitle}</p>
        </header>

        <section className="adm-cards" id="dash-stats" aria-label={t.title}>
          {cards.map((card) => (
            <div key={card.label} className="adm-card">
              <span className="adm-card__label">{card.label}</span>
              <b className="adm-card__num">{card.value}</b>
              {card.note ? <small>{card.note}</small> : null}
            </div>
          ))}
        </section>

        <section className="adm-panel adm-attention" aria-live="polite">
          <h2>{t.attentionTitle}</h2>
          {attention.length === 0 ? (
            <p className="adm-ok">✓ {t.allGood}</p>
          ) : (
            <ul>
              {attention.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
        </section>

        <section className="adm-panel" id="dash-families">
          <h2>{t.familiesTitle}</h2>
          <p className="sub">{t.familiesHint}</p>
          <form method="get" className="adm-search">
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder={copy.manage.searchPlaceholder}
              aria-label={copy.manage.searchPlaceholder}
            />
            {withKids ? <input type="hidden" name="kids" value="1" /> : null}
            <button type="submit">{copy.manage.searchSubmit}</button>
          </form>
          <div className="adm-filters">
            <Link
              className={withKids ? "" : "on"}
              href={`${base}${query ? `?q=${encodeURIComponent(query)}` : ""}`}
            >
              {copy.manage.allFamilies}
            </Link>
            <Link
              className={withKids ? "on" : ""}
              href={`${base}?kids=1${query ? `&q=${encodeURIComponent(query)}` : ""}`}
            >
              {copy.manage.withKidsOnly}
            </Link>
          </div>
          {users.length === 0 ? (
            <p className="sub">{copy.design.empty}</p>
          ) : (
            <ul className="adm-list">
              {users.map((user) => (
                <li key={user.id} className="adm-item">
                  <div className="adm-item__main">
                    <b>{user.name}</b>
                    <small dir="ltr">{user.email}</small>
                    <span className="adm-item__tags">
                      <span className="tag d">
                        {user.role === "ADMIN" ? copy.adminRole : copy.parentRole}
                      </span>
                      <span className="tag">
                        {copy.manage.childrenCount.replace(
                          "{n}",
                          String(user._count.children),
                        )}
                      </span>
                      {user.disabledAt ? (
                        <span className="tag w">{copy.manage.disabledTag}</span>
                      ) : null}
                      <small>{formatDate(user.createdAt)}</small>
                    </span>
                  </div>
                  <Link className="adm-open" href={`${base}/family/${user.id}`}>
                    {copy.manage.openFamily}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="adm-panel" id="dash-explorers">
          <h2>{t.latestChildren}</h2>
          <p className="sub">{t.childrenHint}</p>
          {children.length === 0 ? (
            <p className="sub">{copy.design.empty}</p>
          ) : (
            <ul className="adm-list">
              {children.map((child) => (
                <li key={child.id} className="adm-item">
                  <div className="adm-item__main">
                    <b>{child.name}</b>
                    <small>
                      {copy.parent}: {child.parent.name} · {formatDate(child.createdAt)}
                    </small>
                    <span className="adm-item__tags">
                      <span className={`tag${child.path === "SPECIAL_NEEDS" ? " w" : ""}`}>
                        {child.path === "NORMAL" ? copy.normalPath : copy.needsPath}
                      </span>
                      <span className="tag d">
                        ★ {fmt.format(child.tokens)} {t.stars}
                      </span>
                      <span className="tag d">
                        <Zap className="dash-ico" aria-hidden /> {fmt.format(child.energy)} {t.energy}
                      </span>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="adm-two">
          <section className="adm-panel">
            <h2>{t.trendsTitle}</h2>
            <svg className="adm-chart" viewBox="0 0 400 190" preserveAspectRatio="none" aria-hidden>
              <polygon points={chartArea} fill="#EEE3FC" />
              <polyline points={chartPoints} fill="none" stroke="#7B2FE0" strokeWidth="3" />
            </svg>
          </section>
          <section className="adm-panel">
            <h2>{t.pathsTitle}</h2>
            <p className="sub">{t.pathsHint}</p>
            <div className="adm-paths">
              <div
                className="donut"
                style={{ background: `conic-gradient(${donutBackground})` }}
              >
                <b>{fmt.format(normalPercent)}%</b>
              </div>
              <div className="adm-legend">
                <span>● {copy.normalPath} {fmt.format(normalPercent)}%</span>
                <span>● {copy.needsPath} {fmt.format(100 - normalPercent)}%</span>
              </div>
            </div>
          </section>
        </div>

        <section className="adm-panel" id="dash-roles">
          <h2>{copy.manage.adminsTitle}</h2>
          <p className="sub">{copy.manage.adminsHint}</p>
          <ul className="adm-list">
            {admins.map((admin) => (
              <li key={admin.id} className="adm-item">
                <div className="adm-item__main">
                  <b>{admin.name}</b>
                  <small dir="ltr">{admin.email}</small>
                </div>
              </li>
            ))}
          </ul>
          <RoleForm locale={locale} />
        </section>
      </div>
    </DashboardShell>
  );
}
