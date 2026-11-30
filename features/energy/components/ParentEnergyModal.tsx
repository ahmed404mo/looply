"use client";

import { refillEnergyAction } from "@/features/energy/server/actions";
import type { EnergyState } from "@/features/energy/types";
import DashboardScribble from "@/features/auth/components/DashboardScribble";
import { explorerContent } from "@/features/explorer/content";
import { ENERGY_COST, MAX_ENERGY } from "@/features/energy/constants";
import type { Locale } from "@/lib/i18n";
import { useActionState, useEffect, useState } from "react";
import { createPortal } from "react-dom";

const INITIAL_STATE: EnergyState = {};

export default function ParentEnergyModal({
  locale,
  childId,
  childName,
  tokens,
  energy,
}: {
  locale: Locale;
  childId: string;
  childName: string;
  tokens: number;
  energy: number;
}) {
  const copy = explorerContent[locale].energy;
  const rtl = locale === "ar";
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    refillEnergyAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group relative inline-flex min-h-10 items-center justify-center rounded-full bg-[#FFF0B3] px-4 text-[12px] font-bold text-[#5B1FB0] outline-offset-4 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#7B2FE0] motion-reduce:transition-none sm:text-[13px]"
      >
        <DashboardScribble color="#5B1FB0" />
        <span className="relative group-hover:text-white">{copy.title} · <span dir="auto">{childName}</span></span>
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] grid place-items-center bg-[#30214F]/40 px-4 py-8"
          onClick={() => setOpen(false)}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`energy-title-${childId}`}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-[0_24px_70px_-24px_rgba(48,33,79,0.5)] sm:p-8"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p
                  className={`text-[11px] font-extrabold uppercase text-[#B45309] ${rtl ? "" : "tracking-[0.18em]"}`}
                >
                  {copy.eyebrow}
                </p>
                <h2
                  id={`energy-title-${childId}`}
                  className={`mt-1 text-[22px] font-extrabold text-[#30214F] ${rtl ? "" : "tracking-tight"}`}
                >
                  {copy.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={copy.cancel}
                className="group relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-[#FFFDF7] text-[18px] font-bold text-[#5B1FB0] outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#7B2FE0]"
              >
                <DashboardScribble color="#5B1FB0" />
                <span className="relative group-hover:text-white">×</span>
              </button>
            </div>

            <p className="mt-3 text-[14px] leading-6 text-[#625575]">
              {copy.description}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#FFFDF7] p-4 text-center">
                <p className="text-[22px] font-extrabold text-[#5B1FB0]">
                  {tokens}
                </p>
                <p className="text-[12px] font-semibold text-[#B45309]">
                  {explorerContent[locale].dashboard.children.stars}
                </p>
              </div>
              <div className="rounded-2xl bg-[#FFFDF7] p-4 text-center">
                <p className="text-[22px] font-extrabold text-[#5B1FB0]">
                  {energy}/{MAX_ENERGY}
                </p>
                <p className="text-[12px] font-semibold text-[#B45309]">
                  {explorerContent[locale].dashboard.children.energy}
                </p>
              </div>
            </div>

            <p className="mt-4 rounded-2xl bg-[#FFF0B3] p-3 text-center text-[13px] font-bold text-[#5B1FB0]">
              {copy.cost}
            </p>

            <form action={formAction} className="mt-5 space-y-3">
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="childId" value={childId} />
              {state.message && (
                <p
                  role={state.ok ? "status" : "alert"}
                  aria-live="polite"
                  className={`text-[12px] font-semibold ${state.ok ? "text-[#4B7A5E]" : "text-[#B4485A]"}`}
                >
                  {state.message}
                </p>
              )}
              <button
                type="submit"
                disabled={pending || energy >= MAX_ENERGY || tokens < ENERGY_COST}
                className="group relative flex h-12 w-full cursor-pointer items-center justify-center overflow-hidden rounded-2xl bg-[#7B2FE0] px-5 text-[14px] font-bold text-white outline-offset-4 transition-colors duration-150 hover:bg-[#5B1FB0] focus-visible:outline-2 focus-visible:outline-[#7B2FE0] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
              >
                <DashboardScribble color="#FFFFFF" />
                <span className="relative group-hover:text-[#7B2FE0]">
                  {pending ? "…" : copy.confirm}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="group relative flex h-11 w-full cursor-pointer items-center justify-center overflow-hidden rounded-2xl bg-[#FFFDF7] px-5 text-[13px] font-bold text-[#5B1FB0] outline-offset-4 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#7B2FE0] motion-reduce:transition-none"
              >
                <DashboardScribble color="#5B1FB0" />
                <span className="relative group-hover:text-white">
                  {copy.cancel}
                </span>
              </button>
            </form>
            <p className="mt-4 text-center text-[11px] text-[#B45309]">
              {childName}
            </p>
          </div>
          </div>,
          document.body,
        )}
    </>
  );
}
