import DashboardLoading from "@/features/auth/components/DashboardLoading";
import DashboardShell from "@/features/auth/components/DashboardShell";
import { getAdminOverview } from "@/features/admin/server/admin.service";
import { explorerContent } from "@/features/explorer/content";
import { isLocale, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import "@/styles/dashboards.css";

type AdminProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: AdminProps): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale)
    ? buildMetadata({ locale, path: "/admin", index: false })
    : {};
}

export default async function AdminPage({ params }: AdminProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <Suspense fallback={<DashboardLoading section="admin" locale={locale} />}>
      <AdminContent locale={locale} />
    </Suspense>
  );
}

const THUMBS = [
  "/dashboard/garden.webp",
  "/dashboard/flower.webp",
  "/dashboard/mushroom.webp",
  "/dashboard/toy.webp",
];

async function AdminContent({ locale }: { locale: Locale }) {
  // The (admin) layout gates the group; the service re-checks on purpose and
  // owns the queries so this page stays a pure renderer.
  const { userName, stats, weeklySignups, paths, users, children } =
    await getAdminOverview(locale);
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
            <small className="sub">{design.stats.last7}</small>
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
              <b>100%</b>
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
          <span className="pill">{design.viewAll}</span>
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
          {users.length === 0 ? (
            <p className="sub">{design.empty}</p>
          ) : (
            <table style={{ marginTop: 12 }} id="dash-roles">
              <thead>
                <tr>
                  <th>{copy.name}</th>
                  <th>{copy.role}</th>
                  <th>{design.stats.last7}</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      {user.name}
                      <small dir="ltr">{user.email}</small>
                    </td>
                    <td>
                      <span className="tag d">
                        {user.role === "ADMIN" ? copy.adminRole : copy.parentRole}
                      </span>
                    </td>
                    <td>{formatDate(user.createdAt)}</td>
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

      <span id="dash-settings" aria-hidden="true" style={{ display: "block", height: 1 }} />
    </DashboardShell>
  );
}
