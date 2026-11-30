"use client";

import DashboardScribble from "@/features/auth/components/DashboardScribble";
import { signOut } from "next-auth/react";

export default function DashboardSignOut({
  locale,
  label,
}: {
  locale: string;
  label: string;
}) {
  return (
    <button
      type="button"
      className="btn s g"
      onClick={() => signOut({ callbackUrl: `/${locale}/login` })}
    >
      <DashboardScribble color="#7B2FE0" />
      <span className="relative">{label}</span>
    </button>
  );
}
