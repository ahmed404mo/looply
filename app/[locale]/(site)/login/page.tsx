import LoginForm from "@/features/auth/components/LoginForm";
import { homeForRole } from "@/features/auth/roles";
import "@/styles/register.css";
import "@/styles/site-nav.css";
import { isLocale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { authOptions } from "@/server/auth/options";
import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";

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

  // Already signed in: never show the form again until an explicit sign-out.
  await connection();
  const session = await getServerSession(authOptions);
  if (session?.user?.id && session.user.role) {
    redirect(homeForRole(session.user.role, locale));
  }

  return <LoginForm locale={locale} />;
}
