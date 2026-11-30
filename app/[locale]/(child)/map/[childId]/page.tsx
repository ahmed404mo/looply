import GateFallback from "@/features/auth/components/GateFallback";
import SteppingStonesMap from "@/features/explorer/components/SteppingStonesMap";
import { isLocale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { requireOwnedChild } from "@/server/auth/guards";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

type MapProps = {
  params: Promise<{ locale: string; childId: string }>;
  searchParams: Promise<{ island?: string | string[] }>;
};

// Child ids are created at runtime. With Cache Components, an empty
// generateStaticParams is an error, so this route renders on request.
export async function generateMetadata({ params }: MapProps): Promise<Metadata> {
  const { locale, childId } = await params;
  return isLocale(locale)
    ? buildMetadata({ locale, path: `/map/${childId}`, index: false })
    : {};
}

export default async function ChildMapPage({ params, searchParams }: MapProps) {
  const { locale, childId } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <Suspense fallback={<GateFallback />}>
      <MapContent
        locale={locale}
        childId={childId}
        searchParams={searchParams}
      />
    </Suspense>
  );
}

async function MapContent({
  locale,
  childId,
  searchParams,
}: {
  locale: "en" | "ar";
  childId: string;
  searchParams: MapProps["searchParams"];
}) {
  const { child } = await requireOwnedChild(childId, locale);
  const { island } = await searchParams;
  // The map plays once per child; after that, go straight to the island.
  if (child.mapSeenAt) {
    redirect(
      `/${locale}/child/${child.id}${
        typeof island === "string" ? `?island=${encodeURIComponent(island)}` : ""
      }`,
    );
  }
  return (
    <main>
      <SteppingStonesMap
        locale={locale}
        childId={child.id}
        childName={child.name}
        island={typeof island === "string" ? island : undefined}
      />
    </main>
  );
}
