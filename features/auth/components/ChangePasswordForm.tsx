"use client";

import DashboardScribble from "@/features/auth/components/DashboardScribble";
import { changePasswordAction } from "@/features/auth/server/actions";
import { explorerContent } from "@/features/explorer/content";
import type { Locale } from "@/lib/i18n";
import { useActionState } from "react";

const INITIAL_STATE: { ok?: boolean; message?: string } = {};

/** Settings card body: change the signed-in parent's password. */
export default function ChangePasswordForm({ locale }: { locale: Locale }) {
  const design = explorerContent[locale].dashboard.design;
  const [state, formAction, pending] = useActionState(
    changePasswordAction,
    INITIAL_STATE,
  );

  return (
    <form action={formAction} className="sk" style={{ marginTop: 12 }}>
      <input type="hidden" name="locale" value={locale} />

      <div className="row" style={{ flexWrap: "wrap" }}>
        <label className="sub" htmlFor="cp-current">
          {design.currentPassword}
        </label>
        <input
          id="cp-current"
          name="current"
          type="password"
          required
          autoComplete="current-password"
          className="search"
          style={{ width: "min(280px, 100%)" }}
        />
      </div>
      <div className="row" style={{ flexWrap: "wrap" }}>
        <label className="sub" htmlFor="cp-next">
          {design.newPassword}
        </label>
        <input
          id="cp-next"
          name="next"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="search"
          style={{ width: "min(280px, 100%)" }}
        />
      </div>
      <div className="row" style={{ flexWrap: "wrap" }}>
        <label className="sub" htmlFor="cp-confirm">
          {design.confirmPassword}
        </label>
        <input
          id="cp-confirm"
          name="confirm"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="search"
          style={{ width: "min(280px, 100%)" }}
        />
      </div>

      {state.message && (
        <p
          role={state.ok ? "status" : "alert"}
          aria-live="polite"
          className="sub"
          style={{ color: state.ok ? "var(--grn)" : "#91432C" }}
        >
          {state.message}
        </p>
      )}

      <div>
        <button type="submit" disabled={pending} className="btn">
          <DashboardScribble color="#FFFFFF" />
          <span className="relative">{pending ? "…" : design.changeSubmit}</span>
        </button>
      </div>
    </form>
  );
}
