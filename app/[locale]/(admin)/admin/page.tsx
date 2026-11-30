import DashboardLoading from "@/features/auth/components/DashboardLoading";
import DashboardShell from "@/features/auth/components/DashboardShell";
import { RoleForm } from "@/features/admin/components/AdminActionForms";
import { getAdminOverview } from "@/features/admin/server/admin.service";
import { explorerContent } from "@/features/explorer/content";
import { isLocale, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import "@/styles/dashboards.css";

type AdminProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; kids?: string }>;
};

export async function generateMetadata({ params }: AdminProps): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale)
    ? buildMetadata({ locale, path: "/admin", index: false })
    : {};
}

export default async function AdminPage({ params, searchParams }: AdminProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { q, kids } = await searchParams;

  return (
    <Suspense fallback={<DashboardLoading section="admin" locale={locale} />}>
      <AdminContent
        locale={locale}
        query={(q ?? "").trim()}
        withKids={kids === "1"}
      />
    </Suspense>
  );
}

const THUMBS = [
  "/dashboard/garden.webp",
  "/dashboard/flower.webp",
  "/dashboard/mushroom.webp",
  "/dashboard/toy.webp",
];

async function AdminContent({ locale, query, withKids }: { locale: Locale; query: string; withKids: boolean }) {
  // The (admin) layout gates the group; the service re-checks on purpose and
  // owns the queries so this page stays a pure renderer.
  const { userName, stats, weeklySignups, paths, users, children, admins } =
    await getAdminOverview(locale, query, withKids);
  const copy = explorerContent[locale].admin;
  const design = copy.design;
  const dateFormat = new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", {
    day: "2-digit",
    month: "short",
  });
  const formatDate = (value: Date) => dateFormat.format(value);

  const kpis = [
    { label: design.stats.families, value: stats.families as string | number },
    { label: design.stats.active, value: stats.explorers as string | number },
    { label: design.stats.signups, value: stats.newSignups as string | number },
    {
      label: design.stats.avg,
      value: `${stats.avgMinutes} ${design.stats.min}` as string | number,
    },
  ];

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
  const delta = stats.previousSignups
    ? Math.round(
        ((stats.newSignups - stats.previousSignups) / stats.previousSignups) * 100,
      )
    : 0;

  return (
    <DashboardShell locale={locale} section="admin" name={userName}>
      <div className="row sp" id="dash-home">
        <div>
          <h1 style={{ fontSize: 32 }}>{design.title}</h1>
          <p className="sub">{design.subtitle}</p>
        </div>
        <span className="pill">{design.week}</span>
      </div>

      <div className="g4" data-layer="kpis" id="dash-stats">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="card">
            <small className="sub">{kpi.label}</small>
            <div className="row" style={{ margin: "8px 0" }}>
              <b className="big" style={{ fontSize: 30 }}>
                {kpi.value}
              </b>
              {kpi.label === design.stats.signups && (
                <span className="tag">{delta >= 0 ? "↑" : "↓"} {Math.abs(delta)}%</span>
              )}
            </div>
            {kpi.label === design.stats.signups && (
              <small className="sub">{design.stats.last7}</small>
            )}
          </div>
        ))}
      </div>

      <div className="g2" data-layer="charts">
        <div className="card chart">
          <div className="row sp">
            <h2>{design.chartTitle}</h2>
            <span>
              <span className="pill on">7d</span>
            </span>
          </div>
          <p className="sub">{design.chartHint}</p>
          <svg viewBox="0 0 400 190" preserveAspectRatio="none" aria-hidden>
            <polygon points={chartArea} fill="#EEE3FC" />
            <polyline
              points={chartPoints}
              fill="none"
              stroke="#7B2FE0"
              strokeWidth="3"
            />
          </svg>
        </div>

        <div className="card">
          <h2>{design.prefsTitle}</h2>
          <p className="eyebrow" style={{ margin: "10px 0" }}>
            {design.prefsHint}
          </p>
          <div className="row">
            <div className="donut" style={{ background: `conic-gradient(${donutBackground})` }}>
              <b>{normalPercent}%</b>
            </div>
            <div style={{ fontSize: 12, display: "grid", gap: 8 }}>
              <span>
                ● {copy.normalPath} {normalPercent}%
              </span>
              <span>
                ● {copy.needsPath} {100 - normalPercent}%
              </span>
            </div>
          </div>
          <p className="sub" style={{ marginTop: 14 }}>
            {design.prefsFoot}
          </p>
        </div>
      </div>

      <div className="card" data-layer="explorers" id="dash-explorers">
        <div className="row sp">
          <h2>{design.explorersTitle}</h2>
        </div>
        <p className="sub" style={{ marginBottom: 8 }}>
          {design.explorersHint}
        </p>
        {children.length === 0 ? (
          <p className="sub">{design.empty}</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>{design.table.child}</th>
                <th>{design.table.path}</th>
                <th>{design.table.parent}</th>
                <th>{design.table.stars}</th>
                <th>{design.table.energy}</th>
              </tr>
            </thead>
            <tbody>
              {children.map((child, index) => (
                <tr key={child.id}>
                  <td>
                    {/* eslint-disable-next-line @next/next/no-img-element -- static design art */}
                    <img className="thumb" src={THUMBS[index % THUMBS.length]} alt="" />
                    {child.name}
                    <small>{formatDate(child.createdAt)}</small>
                  </td>
                  <td>
                    <span
                      className={`tag${child.path === "SPECIAL_NEEDS" ? " w" : ""}`}
                    >
                      {child.path === "NORMAL" ? copy.normalPath : copy.needsPath}
                    </span>
                  </td>
                  <td>{child.parent.name}</td>
                  <td>{child.tokens}</td>
                  <td>{child.energy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="g2" id="dash-families">
        <div className="card">
          <div className="row sp">
            <h2>{design.familiesTitle}</h2>
            <span className="eyebrow">{design.viewAll}</span>
          </div>
          <p
            className="card sub"
            style={{ background: "var(--lil)", padding: "14px 20px", border: 0 }}
          >
            ✓ {design.privacy}
          </p>
          <form method="get" className="row" style={{ gap: 8, marginTop: 12 }}>
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder={copy.manage.searchPlaceholder}
              className="search"
              style={{ flex: 1, minWidth: 180 }}
            />
            {withKids ? <input type="hidden" name="kids" value="1" /> : null}
            <button type="submit" className="pill">
              <span className="relative">{copy.manage.searchSubmit}</span>
            </button>
          </form>
          <div className="row" style={{ gap: 6, marginTop: 10 }}>
            <Link
              className={`pill${withKids ? "" : " on"}`}
              href={`/${locale}/admin${query ? `?q=${encodeURIComponent(query)}` : ""}`}
            >
              {copy.manage.allFamilies}
            </Link>
            <Link
              className={`pill${withKids ? " on" : ""}`}
              href={`/${locale}/admin?kids=1${query ? `&q=${encodeURIComponent(query)}` : ""}`}
            >
              {copy.manage.withKidsOnly}
            </Link>
          </div>
          {users.length === 0 ? (
            <p className="sub" style={{ marginTop: 12 }}>
              {design.empty}
            </p>
          ) : (
            <table style={{ marginTop: 12 }}>
              <thead>
                <tr>
                  <th>{copy.name}</th>
                  <th>{copy.role}</th>
                  <th>{design.stats.last7}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      {user.name}
                      <small dir="ltr">{user.email}</small>
                      {user.disabledAt ? (
                        <span className="tag w">{copy.manage.disabledTag}</span>
                      ) : null}
                    </td>
                    <td>
                      <span className="tag d">
                        {user.role === "ADMIN" ? copy.adminRole : copy.parentRole}
                      </span>
                    </td>
                    <td>
                      {copy.manage.childrenCount.replace(
                        "{n}",
                        String(user._count.children),
                      )}
                      <small>{formatDate(user.createdAt)}</small>
                    </td>
                    <td>
                      <Link
                        className="pill"
                        href={`/${locale}/admin/family/${user.id}`}
                      >
                        {copy.manage.openFamily}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="card" id="dash-support">
          <h2>{design.statesTitle}</h2>
          <p className="sub">{design.explorersHint}</p>
          {children.length === 0 ? (
            <p className="sub">{design.empty}</p>
          ) : (
            <div style={{ marginTop: 12 }}>
              {children.slice(0, 3).map((child) => (
                <div className="row" key={child.id} style={{ padding: "9px 0" }}>
                  <span
                    className="circ"
                    style={{
                      width: 28,
                      height: 28,
                      fontSize: 13,
                      background: "var(--lil)",
                      color: "var(--pur)",
                      margin: 0,
                    }}
                  >
                    ✓
                  </span>
                  <div>
                    <b>{child.name}</b>
                    <small className="sub" style={{ display: "block" }}>
                      {copy.parent}: {child.parent.name} · {formatDate(child.createdAt)}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card" id="dash-roles" style={{ marginTop: 20 }}>
        <h2>{copy.manage.adminsTitle}</h2>
        <p className="sub">{copy.manage.adminsHint}</p>
        <table style={{ margin: "12px 0" }}>
          <tbody>
            {admins.map((admin) => (
              <tr key={admin.id}>
                <td>
                  {admin.name}
                  <small dir="ltr">{admin.email}</small>
                </td>
                <td>{formatDate(admin.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <RoleForm locale={locale} />
      </div>

    </DashboardShell>
  );
}
