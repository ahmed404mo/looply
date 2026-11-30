import ResetPasswordForm from "@/features/auth/components/ResetPasswordForm";
import "@/styles/register.css";
import "@/styles/site-nav.css";
import { isLocale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type ResetPasswordProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string }>;
};

export async function generateMetadata({
  params,
}: ResetPasswordProps): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale)
    ? buildMetadata({ locale, path: "/reset-password", index: false })
    : {};
}

export default async function ResetPasswordPage({
  params,
  searchParams,
}: ResetPasswordProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { token = "" } = await searchParams;

  return <ResetPasswordForm locale={locale} token={token} />;
}
