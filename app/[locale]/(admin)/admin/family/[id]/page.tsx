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
import "@/styles/admin.css";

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
      <div className="adm">
        <header className="adm-head">
          <Link href={`/${locale}/admin`} className="adm-back">
            {manage.familyBack}
          </Link>
          <h1 style={{ marginTop: 8 }}>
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
        </header>

        <section className="adm-panel">
          <h2>{copy.overview.childrenSection}</h2>
          {children.length === 0 ? (
            <p className="sub">{copy.design.empty}</p>
          ) : (
            <ul className="adm-list">
              {children.map((child) => (
                <li key={child.id} className="adm-item adm-item--stack">
                  <div className="adm-item__main">
                    <b>{child.name}</b>
                    <small>
                      {manage.storiesLabel}: {child.storiesRead} ·{" "}
                      {manage.sessionsLabel}: {child.sessions} ·{" "}
                      {manage.minutesLabel}: {child.minutes} ·{" "}
                      {copy.design.table.energy}: {child.energy} ·{" "}
                      {copy.design.table.stars}: {child.tokens}
                    </small>
                    {child.islands.length > 0 && (
                      <span className="adm-item__tags">
                        {child.islands.map((island) => (
                          <span
                            key={island.islandName}
                            className={`tag${island.isStoryCompleted ? "" : " d"}`}
                          >
                            {island.islandName}
                            {island.isStoryCompleted ? " ✓" : ""}
                          </span>
                        ))}
                      </span>
                    )}
                  </div>
                  <RefillEnergyForm locale={locale} childId={child.id} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="adm-panel">
          <h2>{manage.resetTitle}</h2>
          {user.role === "ADMIN" ? (
            <p className="sub">{manage.protectedAccount}</p>
          ) : (
            <>
              <p className="sub">{manage.resetHint}</p>
              <div style={{ display: "grid", gap: 12, marginTop: 4 }}>
                <ResetPasswordForm locale={locale} userId={user.id} />
                <DisableAccountForm
                  locale={locale}
                  userId={user.id}
                  disabled={Boolean(user.disabledAt)}
                />
              </div>
            </>
          )}
        </section>

        {user.role === "ADMIN" ? null : (
          <section className="adm-panel adm-danger">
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
          </section>
        )}
      </div>
    </DashboardShell>
  );
}
