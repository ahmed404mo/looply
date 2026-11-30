import ChildHeader from "@/features/children/components/ChildHeader";
import GateFallback from "@/features/auth/components/GateFallback";
import { explorerContent } from "@/features/explorer/content";
import { isLocale, type Locale } from "@/lib/i18n";
import { requireSession } from "@/server/auth/guards";
import { notFound } from "next/navigation";
import { Suspense } from "react";

async function ChildGate({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  await requireSession(locale);
  return (
    <>
      <ChildHeader locale={locale} label={explorerContent[locale].map.back} />
      {children}
    </>
  );
}

export default async function ChildLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <div className="child-shell min-h-screen w-full bg-[#FFFDF7]">
      <Suspense fallback={<GateFallback />}>
        <ChildGate locale={locale}>{children}</ChildGate>
      </Suspense>
    </div>
  );
}
