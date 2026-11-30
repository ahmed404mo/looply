"use client";

import FlairHover from "@/components/interactions/FlairHover";
import type { Locale } from "@/lib/i18n";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

/**
 * Records the visit, then opens the island's native React story book inside
 * the app shell — no external tab and no standalone HTML page.
 */
export default function EbookVideoButton({
  locale,
  href,
  label,
  action,
}: {
  locale: Locale;
  href: string;
  label: string;
  action: (formData: FormData) => Promise<void>;
}) {
  const router = useRouter();
  const [opened, setOpened] = useState(false);
  const [pending, startTransition] = useTransition();

  const openBook = () => {
    if (opened || pending) return;
    setOpened(true);

    const formData = new FormData();
    formData.set("locale", locale);
    startTransition(() => {
      action(formData)
        .then(() => router.push(href))
        .catch(() => setOpened(false));
    });
  };

  return (
    <button
      type="button"
      onClick={openBook}
      disabled={opened || pending}
      className="group relative flex h-11 w-full cursor-pointer items-center justify-center rounded-2xl bg-[#7B2FE0] px-4 text-[13px] font-bold text-white outline-offset-4 transition-colors duration-150 hover:bg-[#5B1FB0] focus-visible:outline-2 focus-visible:outline-[#7B2FE0] disabled:cursor-default disabled:opacity-80 motion-reduce:transition-none"
    >
      <FlairHover color="#FFFFFF" />
      <span className="relative">{label}</span>
    </button>
  );
}
