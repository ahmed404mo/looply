import ForgotPasswordForm from "@/features/auth/components/ForgotPasswordForm";
import "@/styles/register.css";
import "@/styles/site-nav.css";
import { isLocale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type ForgotPasswordProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: ForgotPasswordProps): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale)
    ? buildMetadata({ locale, path: "/forgot-password", index: false })
    : {};
}

export default async function ForgotPasswordPage({
  params,
}: ForgotPasswordProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return <ForgotPasswordForm locale={locale} />;
}
