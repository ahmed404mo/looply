import DashboardLoading from "@/features/auth/components/DashboardLoading";
import AdminOverview from "@/features/admin/components/AdminOverview";
import { getAdminOverview } from "@/features/admin/server/admin.service";
import { isLocale, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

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

async function AdminContent({ locale, query, withKids }: { locale: Locale; query: string; withKids: boolean }) {
  // The (admin) layout gates the group; the service re-checks on purpose and
  // owns the queries so this page stays a pure renderer.
  const data = await getAdminOverview(locale, query, withKids);
  return <AdminOverview locale={locale} data={data} query={query} withKids={withKids} />;
}
