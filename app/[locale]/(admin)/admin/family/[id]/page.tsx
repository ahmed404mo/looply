import DashboardShell from "@/features/auth/components/DashboardShell";
import {
  DeleteFamilyForm,
  DisableAccountForm,
  RefillEnergyForm,
  ResetPasswordForm,
} from "@/features/admin/components/AdminActionForms";
import { getAdminFamily } from "@/features/admin/server/admin.service";
import { explorerContent } from "@/features/explorer/content";
import { isLocale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { requireSession } from "@/server/auth/guards";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import "@/styles/dashboards.css";

type FamilyProps = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: FamilyProps): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale)
    ? buildMetadata({ locale, path: "/admin", index: false })
    : {};
}

export default async function AdminFamilyPage({ params }: FamilyProps) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();

  const session = await requireSession(locale, ["ADMIN"]);
  const data = await getAdminFamily(locale, id);
  if (!data) notFound();

  const { user, children, totals } = data;
  const copy = explorerContent[locale].admin;
  const manage = copy.manage;
  const dateFormat = new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <DashboardShell locale={locale} section="admin" name={session.user.name ?? ""}>
      <div className="row sp">
        <div>
          <Link href={`/${locale}/admin`} className="sub">
            {manage.familyBack}
          </Link>
          <h1 style={{ fontSize: 32, marginTop: 8 }}>
            {user.name}{" "}
            {user.disabledAt ? (
              <span className="tag w">{manage.disabledTag}</span>
            ) : null}
          </h1>
          <p className="sub">
            <span dir="ltr">{user.email}</span> ·{" "}
            {user.role === "ADMIN" ? copy.adminRole : copy.parentRole} ·{" "}
            {dateFormat.format(user.createdAt)} ·{" "}
            {manage.childrenCount.replace("{n}", String(children.length))}
          </p>
        </div>
      </div>

      <div className="g2">
        <div className="card">
          <h2>{manage.resetTitle}</h2>
          {user.role === "ADMIN" ? (
            <p className="sub">{manage.protectedAccount}</p>
          ) : (
            <>
              <p className="sub">{manage.resetHint}</p>
              <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
                <ResetPasswordForm locale={locale} userId={user.id} />
                <DisableAccountForm
                  locale={locale}
                  userId={user.id}
                  disabled={Boolean(user.disabledAt)}
                />
              </div>
            </>
          )}
        </div>

        {user.role === "ADMIN" ? null : (
          <div className="card">
            <h2>{manage.deleteTitle}</h2>
            <p className="sub">{manage.deleteHint}</p>
            <DeleteFamilyForm
              locale={locale}
              userId={user.id}
              email={user.email}
              kids={children.length}
              islands={totals.islands}
              sessions={totals.sessions}
              chapters={totals.chapters}
            />
          </div>
        )}

        <div className="card">
          <h2>{copy.design.explorersTitle}</h2>
          {children.length === 0 ? (
            <p className="sub">{copy.design.empty}</p>
          ) : (
            children.map((child) => (
              <div
                key={child.id}
                style={{ borderTop: "1px solid var(--lil)", padding: "14px 0" }}
              >
                <div className="row sp">
                  <b>{child.name}</b>
                  <RefillEnergyForm locale={locale} childId={child.id} />
                </div>
                <p className="sub" style={{ margin: "6px 0" }}>
                  {manage.storiesLabel}: {child.storiesRead} ·{" "}
                  {manage.sessionsLabel}: {child.sessions} ·{" "}
                  {manage.minutesLabel}: {child.minutes} · {copy.design.table.energy}:{" "}
                  {child.energy} · {copy.design.table.stars}: {child.tokens}
                </p>
                {child.islands.length > 0 && (
                  <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
                    {child.islands.map((island) => (
                      <span
                        key={island.islandName}
                        className={`tag${island.isStoryCompleted ? "" : " d"}`}
                      >
                        {island.islandName}
                        {island.isStoryCompleted ? " ✓" : ""}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
