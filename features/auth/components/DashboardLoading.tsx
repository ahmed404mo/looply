import DashboardShell from "@/features/auth/components/DashboardShell";
import { explorerContent } from "@/features/explorer/content";
import type { Locale } from "@/lib/i18n";

/**
 * One loading state for the parent and admin dashboards. It reuses the exact
 * shell and the skeleton cards from exporting/states.html, so a gate check,
 * a Suspense fallback and a route transition all look identical.
 *
 * Keep this component synchronous: an async fallback suspends again and Next
 * falls back to the site-wide island loader instead of this dashboard shell.
 */
export default function DashboardLoading({
  section = "parent",
  locale,
}: {
  section?: "parent" | "admin";
  locale: Locale;
}) {
  const copy = explorerContent[locale];
  const design = section === "admin" ? copy.admin.design : copy.dashboard.design;
  const heading =
    section === "admin"
      ? copy.admin.design.title
      : copy.dashboard.design.familyTitle;

  return (
    <DashboardShell locale={locale} section={section} name="">
      <div className="row sp">
        <h1 style={{ fontSize: 28 }}>{heading}</h1>
        <span className="sub">{design.week}</span>
      </div>

      <div className="card" style={{ minHeight: 180 }}>
        <b>{design.loadingWins}</b>
        <div className="g4 sk" style={{ gap: 10 }}>
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              className="skel"
              style={{ height: 70, background: "#F3EBFA" }}
            />
          ))}
        </div>
        <div
          className="row"
          style={{ alignItems: "flex-end", gap: 14, marginTop: 20 }}
        >
          {[30, 50, 36, 64, 76, 50, 40].map((height, index) => (
            <div
              key={index}
              className="skel"
              style={{ flex: 1, height, borderRadius: 10 }}
            />
          ))}
        </div>
      </div>

      <div className="g2">
        <div className="card">
          <b>{design.loadingDirectory}</b>
          <div className="sk">
            <div className="skel" style={{ height: 44 }} />
            {[0, 1, 2].map((index) => (
              <div
                key={index}
                className="skel"
                style={{ height: 16, width: "90%" }}
              />
            ))}
          </div>
        </div>
        <div className="card" style={{ background: "var(--lil)" }}>
          <b>{design.loadingWins}</b>
          <div className="sk">
            <div className="skel" style={{ height: 70, background: "#F3EBFA" }} />
            <div className="skel" style={{ height: 16, width: "70%" }} />
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
