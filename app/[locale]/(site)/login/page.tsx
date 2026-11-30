import LoginForm from "@/features/auth/components/LoginForm";
import "@/styles/register.css";
import "@/styles/site-nav.css";
import { isLocale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type LoginProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: LoginProps): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale)
    ? buildMetadata({ locale, path: "/login", index: false })
    : {};
}

export default async function LoginPage({ params }: LoginProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return <LoginForm locale={locale} />;
}
