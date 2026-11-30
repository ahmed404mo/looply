import CreateAccount from "@/features/auth/components/CreateAccount";
import "@/styles/register.css";
import "@/styles/site-nav.css";
import { isLocale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type RegisterProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: RegisterProps): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale)
    ? buildMetadata({ locale, path: "/register", index: false })
    : {};
}

export default async function RegisterPage({ params }: RegisterProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return <CreateAccount locale={locale} />;
}
