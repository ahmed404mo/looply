import DashboardScribble from "@/features/auth/components/DashboardScribble";
import DashboardLoading from "@/features/auth/components/DashboardLoading";
import DashboardShell from "@/features/auth/components/DashboardShell";
import AddChildForm from "@/features/children/components/AddChildForm";
import { getDashboardData } from "@/features/children/server/dashboard.service";
import ChangePasswordForm from "@/features/auth/components/ChangePasswordForm";
import EditChildForm from "@/features/children/components/EditChildForm";
import ParentEnergyModal from "@/features/energy/components/ParentEnergyModal";
import { MAX_ENERGY } from "@/features/energy/constants";
import { DAILY_PLAY_MINUTES } from "@/features/explorer/constants";
import { explorerContent } from "@/features/explorer/content";
import { isLocale, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import Link from "next/link";
import { BookOpen, Check, Clock, Flame, Square, Star, Zap } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Suspense } from "react";

import "@/styles/dashboards.css";

type DashboardProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ child?: string | string[] }>;
};

export async function generateMetadata({ params }: DashboardProps): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale)
    ? buildMetadata({ locale, path: "/dashboard", index: false })
    : {};
}

export default async function DashboardPage({ params, searchParams }: DashboardProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { child } = await searchParams;

  return (
    <Suspense fallback={<DashboardLoading section="parent" locale={locale} />}>
      <DashboardContent
        locale={locale}
        childParam={typeof child === "string" ? child : undefined}
      />
    </Suspense>
  );
}

async function DashboardContent({
  locale,
  childParam,
}: {
  locale: Locale;
  childParam?: string;
}) {
  const { userName, children, totals } = await getDashboardData(locale);
  const copy = explorerContent[locale].dashboard;
  const design = copy.design;
  // The header switcher picks which explorer this page is about; an
  // unknown or missing ?child= falls back to the first explorer.
  const first = children.find((child) => child.id === childParam) ?? children[0];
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

  const allZeroWeek = week.length > 0 && week.every((day) => day.minutes === 0);

  // One pastel identity per explorer, cycled by position: the colour shows
  // up on the avatar and the selected card's ring.
  const KID_COLORS = [
    { bg: "#EEE3FC", fg: "#5B21B6" },
    { bg: "#DFF3E4", fg: "#1E6B41" },
    { bg: "#FFE8D6", fg: "#9A4A12" },
    { bg: "#DCEEFF", fg: "#1D4E9E" },
    { bg: "#FFE0EE", fg: "#9E2A5C" },
  ];

  return (
    <DashboardShell
      locale={locale}
      section="parent"
      name={userName}
      explorers={children.map((child) => ({ id: child.id, name: child.name }))}
      selectedExplorerId={first?.id}
    >
      {/* Next step: the home screen answers "what do I do now?" first. */}
      <section className="card next-step" id="dash-home">
        {/* eslint-disable-next-line @next/next/no-img-element -- mascot art */}
        <img className="dash-mascot" src="/dashboard/fox.webp" alt="" />
        <div className="next-step-body">
          <h1 style={{ fontSize: 24 }}>
            {first
              ? design.nextStepReady.replace("{name}", firstName)
              : design.nextStepEmpty}
          </h1>
          <p style={{ marginTop: 14 }}>
            {first ? (
              <Link href={`/${locale}/child/${first.id}`} className="btn">
                <DashboardScribble color="#FFFFFF" />
                <span className="relative">
                  {design.playNow.replace("{name}", firstName)}
                </span>
              </Link>
            ) : (
              <a href="#dash-children" className="btn">
                <DashboardScribble color="#FFFFFF" />
                <span className="relative">{design.addChild}</span>
              </a>
            )}
          </p>
        </div>
      </section>

      {/* One-line family summary instead of four stat cards. */}
      <div className="card summary-strip" role="status">
        <span>
          <Star className="dash-ico strip-star" fill="currentColor" aria-hidden />{" "}
          <b>{totals.stars}</b> {design.stats.stars}
        </span>
        <span aria-hidden className="strip-dot">·</span>
        <span>
          <Clock className="dash-ico" aria-hidden /> <b>{minuteLabel(totals.minutes)}</b> {design.stats.time}
        </span>
        <span aria-hidden className="strip-dot">·</span>
        <span>
          <BookOpen className="dash-ico" aria-hidden /> <b>{totals.storiesRead}</b> {design.stats.stories}
        </span>
        <span aria-hidden className="strip-dot">·</span>
        <span>
          <Flame className="dash-ico" aria-hidden /> <b>{totals.streak}</b> {design.stats.days}
        </span>
        <span aria-hidden className="strip-dot">·</span>
        <span>
          <Zap className="dash-ico" aria-hidden /> <b>{totals.energy}</b> {copy.children.energy}
        </span>
      </div>

      {/* Explorers first: one big card per child, one clear action. */}
      <section id="dash-children">
        <div className="row sp">
          <h2 style={{ fontSize: 22 }}>{copy.children.title}</h2>
          <span className="eyebrow">
            {children.length === 1
              ? design.explorerCount.one
              : children.length === 2
                ? design.explorerCount.two
                : design.explorerCount.many.replace(
                    "{n}",
                    String(children.length),
                  )}
          </span>
        </div>
        {children.length === 0 ? (
          <p className="sub" style={{ marginTop: 12 }}>{copy.children.empty}</p>
        ) : (
          <div className="g2" style={{ marginTop: 14 }}>
            {children.map((child, index) => {
              const color = KID_COLORS[index % KID_COLORS.length];
              const selected = first?.id === child.id;
              return (
                <article
                  key={child.id}
                  className={`card explorer-card${selected ? " is-selected" : ""}`}
                  style={{ "--kid": color.fg } as CSSProperties}
                >
                  <div className="row">
                    <span
                      className="kid-avatar"
                      style={{ background: color.bg, color: color.fg }}
                      aria-hidden
                    >
                      {child.name.trim().charAt(0).toUpperCase() || "?"}
                    </span>
                    <div>
                      <b dir="auto" style={{ fontSize: 19 }}>{child.name}</b>
                      <span className="pill" style={{ marginInlineStart: 8 }}>
                        {child.path === "NORMAL"
                          ? copy.add.ordinary
                          : copy.add.unordinary}
                      </span>
                      {child.conditions && (
                        <p className="sub" dir="auto">{child.conditions}</p>
                      )}
                    </div>
                  </div>
                  <p className="kid-nums">
                    <Star className="dash-ico" fill="currentColor" aria-hidden /> {child.tokens} {copy.children.stars}
                    {"  ·  "}
                    <Zap className="dash-ico" aria-hidden /> {child.energy}/{MAX_ENERGY} {copy.children.energy}
                  </p>
                  <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
                    <Link href={`/${locale}/child/${child.id}`} className="btn">
                      <DashboardScribble color="#FFFFFF" />
                      <span className="relative">
                        {design.playNow.replace("{name}", child.name)}
                      </span>
                    </Link>
                    {!selected && (
                      <Link
                        href={`/${locale}/dashboard?child=${child.id}`}
                        className="pill"
                      >
                        <DashboardScribble color="#7B2FE0" />
                        <span className="relative">{design.detailsLabel}</span>
                      </Link>
                    )}
                  </div>
                  <EditChildForm locale={locale} child={child} />
                </article>
              );
            })}
          </div>
        )}
        <details className="dash-add-details">
          <summary className="btn s g">
            <span className="relative">{design.addChild}</span>
          </summary>
          <AddChildForm locale={locale} resetKey={children.length} />
        </details>
      </section>

      {/* Everything else folds into one "more" section below the fold. */}
      <section id="dash-more">
        <h2 style={{ fontSize: 22, marginBottom: 4 }}>{design.moreSection}</h2>
        <div className="g2" data-layer="progress" id="dash-progress">
          <div className="card">
            <div className="row sp">
              <h2>{design.progressTitle}</h2>
              <span className="eyebrow">{design.progressHint}</span>
            </div>
            {week.length === 0 || allZeroWeek ? (
              <p className="sub" style={{ marginTop: 18 }}>{design.emptyWeek}</p>
            ) : (
              <div className="bars">
                {week.map((day) => (
                  <div
                    key={day.label}
                    className={day.minutes === maxMinutes && day.minutes > 0 ? "hi" : undefined}
                  >
                    {day.minutes}
                    <i style={{ height: `${Math.min(day.minutes * 3.4, 110)}px` }} />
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
            {(first?.skills ?? []).length === 0 ? (
              <p className="sub" style={{ marginTop: 18 }}>{design.empty}</p>
            ) : (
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
            )}
            <p className="sub" style={{ marginTop: 18 }}>{design.growthFoot}</p>
          </div>
        </div>

        <div className="g2" data-layer="plan" id="dash-plan" style={{ marginTop: 18 }}>
          <div className="card">
            <div className="row sp">
              <h2>
                {design.planTitle} <span dir="auto">{firstName}</span>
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
                    <span dir="auto">{child.name}</span>:{" "}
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
            {first && first.skills.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <p className="eyebrow">{design.planStepsTitle}</p>
                <div className="sk" style={{ marginTop: 8 }}>
                  {first.skills.map((skill) => (
                    <div key={skill.name} className="row sp sub">
                      <b style={{ color: "var(--ink)" }}>
                        {design.skills[skill.name as keyof typeof design.skills] ??
                          skill.name}
                      </b>
                      <span>
                        {[design.planSteps.video, design.planSteps.story, design.planSteps.game].map(
                          (label, index) => (
                            <span key={label}>
                              {index > 0 && " · "}
                              {skill.steps[index] ? (
                                <Check className="dash-ico" aria-hidden />
                              ) : (
                                <Square className="dash-ico" aria-hidden />
                              )}
                              {label}
                            </span>
                          ),
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="card" style={{ background: "var(--mint)" }} id="dash-energy">
            <h2>{design.rhythmTitle}</h2>
            <p className="big" style={{ fontSize: 20, marginTop: 14 }}>
              <Clock className="dash-ico" aria-hidden /> {totals.minutesToday} / {DAILY_PLAY_MINUTES * children.length}{" "}
              {design.stats.min}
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
            <p className="sub">{design.dailyLimitDetail}</p>
          </div>
        </div>

        <div
          className="card"
          style={{ background: "var(--sun)", marginTop: 18 }}
          id="dash-states"
        >
          <span className="eyebrow">{design.tipKicker}</span>
          <h2 style={{ margin: "10px 0" }}>{design.tipTitle}</h2>
          <p>💡 {design.tipText}</p>
        </div>

        <div className="card" style={{ marginTop: 18 }} id="dash-settings">
          <h2>{design.settingsTitle}</h2>
          <p className="sub">{design.settingsHint}</p>
          <ChangePasswordForm locale={locale} />
        </div>
      </section>
    </DashboardShell>
  );
}
