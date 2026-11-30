import DashboardLoadingClient from "@/features/auth/components/DashboardLoadingClient";
import { isLocale } from "@/lib/i18n";
import { requireSession } from "@/server/auth/guards";
import { notFound } from "next/navigation";
import { Suspense } from "react";

/**
 * The layout itself stays synchronous so its Suspense fallback becomes part of
 * the static shell. Session access and locale validation are pushed into an
 * async child — otherwise Next would use the higher, site-wide loading.tsx.
 */
async function ParentGate({
  locale: rawLocale,
  children,
}: {
  locale: string;
  children: React.ReactNode;
}) {
  if (!isLocale(rawLocale)) notFound();
  await requireSession(rawLocale, ["PARENT", "ADMIN"]);
  return <>{children}</>;
}

export default function ParentLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  return (
    <Suspense fallback={<DashboardLoadingClient section="parent" />}>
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
  return <ParentGate locale={locale}>{children}</ParentGate>;
}
