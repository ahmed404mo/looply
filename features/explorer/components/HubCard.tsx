import FlairHover from "@/components/interactions/FlairHover";
import type { Locale } from "@/lib/i18n";
import type { ReactNode } from "react";
import EbookVideoButton from "./EbookVideoButton";

export type HubStatus = "active" | "done" | "locked";

/** One activity tile in the learning hub. Actions stay server-side. */
export default function HubCard({
  locale,
  title,
  text,
  badge,
  status,
  icon,
  action,
  href,
}: {
  locale: Locale;
  title: string;
  text: string;
  badge: string;
  status: HubStatus;
  icon: ReactNode;
  action?: (formData: FormData) => Promise<void>;
  href?: string;
}) {
  const rtl = locale === "ar";
  const inactive = status !== "active";

  return (
    <article
      className={`flex h-full flex-col rounded-[28px] bg-white p-6 shadow-card ${inactive ? "opacity-75" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={`grid size-12 place-items-center rounded-2xl ${status === "active" ? "bg-[#7B2FE0] text-white" : "bg-[#FFF0B3] text-[#B45309]"}`}
          aria-hidden
        >
          {icon}
        </span>
        <span className="rounded-full bg-[#FFFDF7] px-3 py-1 text-[11px] font-extrabold text-[#B45309]">
          {badge}
        </span>
      </div>

      <h2
        className={`mt-5 text-[20px] font-extrabold text-[#30214F] ${rtl ? "" : "tracking-tight"}`}
      >
        {title}
      </h2>
      <p className="mt-2 flex-1 text-[13px] leading-6 text-[#625575]">{text}</p>

      {status === "active" && action ? (
        href ? (
          <div className="mt-5">
            <EbookVideoButton
              locale={locale}
              href={href}
              label={badge}
              action={action}
            />
          </div>
        ) : (
          <form action={action} className="mt-5">
            <input type="hidden" name="locale" value={locale} />
            <button
              type="submit"
              className="group relative flex h-11 w-full cursor-pointer items-center justify-center rounded-2xl bg-[#7B2FE0] px-4 text-[13px] font-bold text-white outline-offset-4 transition-colors duration-150 hover:bg-[#5B1FB0] focus-visible:outline-2 focus-visible:outline-[#7B2FE0] motion-reduce:transition-none"
            >
              <FlairHover color="#FFFFFF" />
              <span className="relative">
                {badge}
              </span>
            </button>
          </form>
        )
      ) : (
        <div className="mt-5 grid h-11 place-items-center rounded-2xl bg-[#FFFDF7] px-4 text-center text-[12px] font-bold text-[#B45309]">
          {badge}
        </div>
      )}
    </article>
  );
}
