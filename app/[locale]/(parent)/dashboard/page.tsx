import DashboardScribble from "@/features/auth/components/DashboardScribble";
import DashboardLoading from "@/features/auth/components/DashboardLoading";
import DashboardShell from "@/features/auth/components/DashboardShell";
import AddChildForm from "@/features/children/components/AddChildForm";
import { getDashboardData } from "@/features/children/server/dashboard.service";
import ParentEnergyModal from "@/features/energy/components/ParentEnergyModal";
import { MAX_ENERGY } from "@/features/energy/constants";
import { DAILY_PLAY_MINUTES } from "@/features/explorer/constants";
import { explorerContent } from "@/features/explorer/content";
import { isLocale, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Suspense } from "react";

import "@/styles/dashboards.css";

type DashboardProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: DashboardProps): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale)
    ? buildMetadata({ locale, path: "/dashboard", index: false })
    : {};
}

export default async function DashboardPage({ params }: DashboardProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <Suspense fallback={<DashboardLoading section="parent" locale={locale} />}>
      <DashboardContent locale={locale} />
    </Suspense>
  );
}

async function DashboardContent({ locale }: { locale: Locale }) {
  const { userName, children, totals } = await getDashboardData(locale);
  const copy = explorerContent[locale].dashboard;
  const design = copy.design;
  const first = children[0];
  const firstName = first?.name ?? "";
  const week = first?.week ?? [];
  const maxMinutes = Math.max(1, ...week.map((day) => day.minutes));
  const minutesPercent = Math.min(
    100,
    Math.round(
      (totals.minutesToday /
        Math.max(1, DAILY_PLAY_MINUTES * children.length)) *
        100,
    ),
  );
  const minuteLabel = (value: number) =>
    locale === "ar" ? `${value} ${design.stats.min}` : `${value}m`;
  const kidsLabel =
    locale === "ar"
      ? children.length === 1
        ? "طفل"
        : children.length === 2
          ? "طفلان"
          : "أطفال"
      : children.length === 1
        ? "explorer"
        : "explorers";

  const stats = [
    {
      label: design.stats.time,
      value: minuteLabel(totals.minutes),
      note: `${children.length} ${kidsLabel}`,
      background: "var(--lil)",
    },
    {
      label: design.stats.lessons,
      value: totals.lessons,
      note: `${design.stats.lessons} ${copy.children.stars}`,
      background: "var(--mint)",
    },
    {
      label: design.stats.stars,
      value: totals.stars,
      note: `${copy.children.stars} ${copy.stats.stars.toLowerCase()}`,
      background: "var(--sun)",
    },
    {
      label: design.stats.streak,
      value: `${totals.streak} ${design.stats.days}`,
      note: `${totals.streak} ${design.stats.days}`,
      background: "var(--peach)",
    },
  ];

  return (
    <DashboardShell
      locale={locale}
      section="parent"
      name={userName}
      explorerNames={children.map((child) => child.name)}
    >
      <div className="row sp" id="dash-home">
        <h1 style={{ fontSize: 28 }}>{design.familyTitle}</h1>
        <span className="sub">{design.week}</span>
      </div>

      <section className="card hero" data-layer="hero" id="dash-hero">
        {/* eslint-disable-next-line @next/next/no-img-element -- static design art */}
        <img src="/dashboard/sky.webp" alt="" />
        <div>
          <span className="eyebrow">{design.kicker}</span>
          <h1>
            {firstName
              ? locale === "ar"
                ? `أسبوع ${firstName}`
                : `${firstName}'s week`
              : design.familyTitle}
          </h1>
          <p>{design.heroHint}</p>
          <p style={{ marginTop: 18 }}>
            <Link
              href={first ? `/${locale}/child/${first.id}` : "#dash-add"}
              className="btn"
            >
              <DashboardScribble color="#FFFFFF" />
              <span className="relative">{design.continue}</span>
            </Link>
          </p>
          {children.length > 0 && (
            <p className="row" style={{ flexWrap: "wrap", gap: 8, marginTop: 10 }}>
              {children.map((child) => (
                <Link
                  key={child.id}
                  href={`/${locale}/child/${child.id}`}
                  className="btn s g"
                >
                  <DashboardScribble color="#7B2FE0" />
                  <span className="relative">
                    {design.playNow.replace("{name}", child.name)}
                  </span>
                </Link>
              ))}
            </p>
          )}
        </div>
      </section>

      <div className="g4" data-layer="stats">
        {stats.map((stat) => (
          <div key={stat.label} className="stat" style={{ background: stat.background }}>
            {stat.label}
            <b>{stat.value}</b>
            <small>{stat.note}</small>
          </div>
        ))}
      </div>

      <div className="g2" data-layer="progress" id="dash-progress">
        <div className="card">
          <div className="row sp">
            <h2>{design.progressTitle}</h2>
            <span className="eyebrow">{design.progressHint}</span>
          </div>
          <p className="sub">
            {design.progressHint}: {minuteLabel(totals.minutes)}
            <br />
            <b style={{ color: "var(--pur)" }}>{design.dailyLimitDetail}</b>
          </p>
          {week.length === 0 ? (
            <p className="sub" style={{ marginTop: 18 }}>{design.empty}</p>
          ) : (
            <div className="bars">
              {week.map((day) => (
                <div
                  key={day.label}
                  className={day.minutes === maxMinutes && day.minutes > 0 ? "hi" : undefined}
                >
                  {day.minutes}
                  <i style={{ height: `${day.minutes * 3.4}px` }} />
                  {day.label}
                </div>
              ))}
            </div>
          )}
          <p className="sub">{design.progressFoot}</p>
        </div>

        <div className="card">
          <h2>{design.growthTitle}</h2>
          <p className="sub">{design.growthHint}</p>
          <div className="dn" style={{ flexWrap: "wrap" }}>
            {(first?.skills ?? []).map((skill) => (
              <div key={skill.name}>
                <div
                  className="ring"
                  style={
                    {
                      "--p": skill.percent,
                      "--c": skill.color,
                    } as CSSProperties
                  }
                >
                  <b>{skill.percent}%</b>
                </div>
                {design.skills[skill.name as keyof typeof design.skills] ??
                  skill.name}
              </div>
            ))}
          </div>
          <p className="sub" style={{ marginTop: 18 }}>{design.growthFoot}</p>
        </div>
      </div>

      <div className="g2" data-layer="plan" id="dash-plan">
        <div className="card">
          <div className="row sp">
            <h2>
              {design.planTitle} {firstName}
            </h2>
            <span className="eyebrow">{design.pathLabel}</span>
          </div>
          <p className="sub">{design.planHint}</p>
          <p className="row" style={{ margin: "12px 0", flexWrap: "wrap" }}>
            {children.length === 0 ? (
              <span className="sub">{design.empty}</span>
            ) : (
              children.map((child) => (
                <span key={child.id} className="pill">
                  {child.name}:{" "}
                  {child.path === "NORMAL" ? copy.add.ordinary : copy.add.unordinary}
                </span>
              ))
            )}
          </p>
          {first && (
            <div className="row sp sub">
              <span>{copy.children.energy}</span>
              <b style={{ color: "var(--ink)" }}>{first.energy} / {MAX_ENERGY}</b>
            </div>
          )}
        </div>

        <div className="card" style={{ background: "var(--mint)" }} id="dash-energy">
          <h2>{design.rhythmTitle}</h2>
          <p className="big" style={{ fontSize: 20, marginTop: 14 }}>
            {totals.minutesToday} {design.rhythmUsed}{" "}
            {DAILY_PLAY_MINUTES * children.length} {design.rhythmUnit}
          </p>
          <div className="meter">
            <i style={{ width: `${minutesPercent}%` }} />
          </div>
          {children.length > 0 && (
            <div className="row" style={{ flexWrap: "wrap", gap: 8, marginTop: 14 }}>
              {children.map((child) => (
                <ParentEnergyModal
                  key={child.id}
                  locale={locale}
                  childId={child.id}
                  childName={child.name}
                  tokens={child.tokens}
                  energy={child.energy}
                />
              ))}
            </div>
          )}
          <p className="sub">
            {design.dailyLimit}:{" "}
            <b style={{ color: "var(--ink)" }}>
              {DAILY_PLAY_MINUTES * children.length} {design.stats.min}
            </b>
          </p>
          <p className="sub">{design.dailyLimitDetail}</p>
          <p className="sub">
            {copy.children.energy}:{" "}
            <b style={{ color: "var(--ink)" }}>
              {totals.energy} / {MAX_ENERGY * children.length}
            </b>
          </p>
          <p style={{ margin: "14px 0" }}>
            <Link href="#dash-children" className="pill">
              <DashboardScribble color="#7B2FE0" />
              <span className="relative">{design.manage}</span>
            </Link>
          </p>
        </div>
      </div>

      <div className="g2" data-layer="badges">
        <div className="card">
          <div className="row sp">
            <h2>{design.badgesTitle.replace("{name}", firstName || design.familyTitle)}</h2>
            <span className="eyebrow">{design.progressHint}</span>
          </div>
          <div className="dn">
            <div>
              <div className="circ" style={{ background: "var(--sun)", color: "var(--pur)" }}>
                ★
              </div>
              {design.stats.stars}
            </div>
            <div>
              <div className="circ" style={{ background: "var(--mint)", color: "var(--grn)" }}>
                ✓
              </div>
              {design.stats.lessons}
            </div>
            <div>
              <div className="circ" style={{ background: "var(--lil)", color: "var(--pur)" }}>
                {totals.streak}
              </div>
              {design.stats.streak}
            </div>
          </div>
        </div>

        <div className="card" style={{ background: "var(--sun)" }} id="dash-states">
          <span className="eyebrow">{design.tipKicker}</span>
          <h2 style={{ margin: "10px 0" }}>{design.tipTitle}</h2>
          <p>{design.tipText}</p>
        </div>
      </div>

      <div className="card row sp" id="dash-messages">
        <div>
          <h2>{design.moreTitle}</h2>
          <p className="sub">{design.moreHint}</p>
        </div>
        <Link href="#dash-add" className="pill">
          <DashboardScribble color="#7B2FE0" />
          <span className="relative">{design.addChild}</span>
        </Link>
      </div>

      <div className="card row sp" id="dash-play">
        <div>
          <h2>{design.playTitle}</h2>
          <p className="sub">{design.playHint}</p>
        </div>
        <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
          {children.length === 0 ? (
            <span className="sub">{design.empty}</span>
          ) : (
            children.map((child) => (
              <Link
                key={child.id}
                href={`/${locale}/child/${child.id}`}
                className="btn"
              >
                <DashboardScribble color="#FFFFFF" />
                <span className="relative">
                  {design.playNow.replace("{name}", child.name)}
                </span>
              </Link>
            ))
          )}
        </div>
      </div>

      <div className="card" id="dash-children">
        <div className="row sp">
          <h2>{copy.children.title}</h2>
          <span className="eyebrow">
            {children.length} {copy.stats.children.toLowerCase()}
          </span>
        </div>
        {children.length === 0 ? (
          <p className="sub">{copy.children.empty}</p>
        ) : (
          <div className="child-list">
            {children.map((child) => (
              <div key={child.id} className="child-row">
                <div className="child-who">
                  <b>{child.name}</b>
                  <span className="pill">
                    {child.path === "NORMAL"
                      ? copy.add.ordinary
                      : copy.add.unordinary}
                  </span>
                  {child.conditions && (
                    <span className="sub">{child.conditions}</span>
                  )}
                </div>
                <div className="row child-actions" style={{ flexWrap: "wrap" }}>
                  <span className="sub">
                    {child.tokens} {copy.children.stars} · {child.energy}/
                    {MAX_ENERGY} {copy.children.energy}
                  </span>
                  <Link
                    href={`/${locale}/child/${child.id}`}
                    className="btn s"
                  >
                    <DashboardScribble color="#FFFFFF" />
                    <span className="relative">{copy.children.openChild}</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AddChildForm locale={locale} resetKey={children.length} />

    </DashboardShell>
  );
}
