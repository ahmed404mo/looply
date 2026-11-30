"use client";

import {
  refillChildEnergyAction,
  resetUserPasswordAction,
  setUserDisabledAction,
  setUserRoleAction,
  type AdminActionState,
} from "@/features/admin/server/actions";
import { explorerContent } from "@/features/explorer/content";
import type { Locale } from "@/lib/i18n";
import { useActionState } from "react";

const INITIAL: AdminActionState = {};

function Message({ state }: { state: AdminActionState }) {
  if (!state.message) return null;
  return (
    <p
      role={state.ok ? "status" : "alert"}
      aria-live="polite"
      className="sub"
      style={{ color: state.ok ? "var(--grn)" : "#91432C" }}
    >
      {state.message}
    </p>
  );
}

export function DisableAccountForm({
  locale,
  userId,
  disabled,
}: {
  locale: Locale;
  userId: string;
  disabled: boolean;
}) {
  const copy = explorerContent[locale].admin.manage;
  const [state, action, pending] = useActionState(setUserDisabledAction, INITIAL);
  return (
    <form action={action} className="row" style={{ gap: 8, flexWrap: "wrap" }}>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="disable" value={disabled ? "0" : "1"} />
      <button type="submit" disabled={pending} className="pill">
        <span className="relative">
          {pending ? "…" : disabled ? copy.enableSubmit : copy.disableSubmit}
        </span>
      </button>
      <Message state={state} />
    </form>
  );
}

export function ResetPasswordForm({
  locale,
  userId,
}: {
  locale: Locale;
  userId: string;
}) {
  const copy = explorerContent[locale].admin.manage;
  const [state, action, pending] = useActionState(resetUserPasswordAction, INITIAL);
  return (
    <form action={action} className="row" style={{ gap: 8, flexWrap: "wrap" }}>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="userId" value={userId} />
      <input
        type="text"
        name="next"
        required
        minLength={8}
        placeholder={copy.resetTitle}
        className="search"
        style={{ width: "min(220px, 100%)" }}
        autoComplete="off"
      />
      <button type="submit" disabled={pending} className="pill">
        <span className="relative">{pending ? "…" : copy.resetSubmit}</span>
      </button>
      <Message state={state} />
    </form>
  );
}

export function RoleForm({ locale }: { locale: Locale }) {
  const copy = explorerContent[locale].admin.manage;
  const [state, action, pending] = useActionState(setUserRoleAction, INITIAL);
  return (
    <form action={action} className="row" style={{ gap: 8, flexWrap: "wrap" }}>
      <input type="hidden" name="locale" value={locale} />
      <input
        type="email"
        name="email"
        required
        placeholder={copy.grantPlaceholder}
        className="search"
        style={{ width: "min(260px, 100%)" }}
      />
      <button
        type="submit"
        name="makeAdmin"
        value="1"
        disabled={pending}
        className="pill"
      >
        <span className="relative">{copy.grantSubmit}</span>
      </button>
      <button
        type="submit"
        name="makeAdmin"
        value="0"
        disabled={pending}
        className="pill"
      >
        <span className="relative">{copy.revokeSubmit}</span>
      </button>
      <Message state={state} />
    </form>
  );
}

export function RefillEnergyForm({
  locale,
  childId,
}: {
  locale: Locale;
  childId: string;
}) {
  const copy = explorerContent[locale].admin.manage;
  const [state, action, pending] = useActionState(refillChildEnergyAction, INITIAL);
  return (
    <form action={action} className="row" style={{ gap: 8, alignItems: "center", flexWrap: "wrap" }}>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="childId" value={childId} />
      <input
        type="number"
        name="amount"
        min={0}
        max={99}
        defaultValue={1}
        aria-label={copy.energyAmount}
        title={copy.energyAmount}
        className="search"
        style={{ width: 76 }}
      />
      <button type="submit" name="mode" value="add" disabled={pending} className="pill">
        <span className="relative">{copy.addSubmit}</span>
      </button>
      <button type="submit" name="mode" value="set" disabled={pending} className="pill">
        <span className="relative">{copy.setSubmit}</span>
      </button>
      <button type="submit" name="mode" value="full" disabled={pending} className="pill">
        <span className="relative">{pending ? "…" : copy.refillSubmit}</span>
      </button>
      <Message state={state} />
    </form>
  );
}
