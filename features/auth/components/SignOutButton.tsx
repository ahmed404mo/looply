"use client";

import FlairHover from "@/components/interactions/FlairHover";
import { signOut } from "next-auth/react";

export default function SignOutButton({
  locale,
  label,
}: {
  locale: string;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: `/${locale}/login` })}
      className="group relative inline-flex min-h-10 items-center rounded-full bg-[#FFF0B3] px-4 text-[13px] font-bold text-[#5B1FB0] outline-offset-4 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#7B2FE0] motion-reduce:transition-none sm:px-5"
    >
      <FlairHover color="#FFFFFF" />
      <span className="relative group-hover:text-[#5B1FB0]">
        {label}
      </span>
    </button>
  );
}
