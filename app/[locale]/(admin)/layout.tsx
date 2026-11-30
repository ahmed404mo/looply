import DashboardLoadingClient from "@/features/auth/components/DashboardLoadingClient";
import { isLocale } from "@/lib/i18n";
import { requireSession } from "@/server/auth/guards";
import { notFound } from "next/navigation";
import { Suspense } from "react";

/**
 * Admin-only boundary. Permissions here are independent from the parent
 * dashboard: an ADMIN can open both, but a PARENT can never enter this group.
 * The outer layout stays synchronous so its dashboard skeleton is the static
 * shell; the session read lives in an async child behind Suspense.
 */
async function AdminGate({
  locale: rawLocale,
  children,
}: {
  locale: string;
  children: React.ReactNode;
}) {
  if (!isLocale(rawLocale)) notFound();
  await requireSession(rawLocale, ["ADMIN"]);
  return <>{children}</>;
}

export default function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  return (
    <Suspense fallback={<DashboardLoadingClient section="admin" />}>
      <GateFromParams params={params}>{children}</GateFromParams>
    </Suspense>
  );
}

async function GateFromParams({
  params,
  children,
}: {
  params: Promise<{ locale: string }>;
  children: React.ReactNode;
}) {
  const { locale } = await params;
  return <AdminGate locale={locale}>{children}</AdminGate>;
}
