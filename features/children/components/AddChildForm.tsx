"use client";

import DashboardScribble from "@/features/auth/components/DashboardScribble";
import { addChildAction } from "@/features/children/server/actions";
import type { AddChildState } from "@/features/children/types";
import { explorerContent } from "@/features/explorer/content";
import type { Locale } from "@/lib/i18n";
import { useActionState, useEffect, useRef, useState } from "react";

const INITIAL_STATE: AddChildState = {};

/**
 * The parent passes the current child count as `resetKey`: a successful add
 * refreshes the dashboard, the count changes, and the form remounts clean
 * without setting state from inside an effect.
 */
export default function AddChildForm({
  locale,
  resetKey = 0,
}: {
  locale: Locale;
  resetKey?: number;
}) {
  return <AddChildFields key={resetKey} locale={locale} />;
}

function AddChildFields({ locale }: { locale: Locale }) {
  const dashboard = explorerContent[locale].dashboard;
  const copy = dashboard.add;
  const design = dashboard.design;
  const formRef = useRef<HTMLFormElement>(null);
  const [path, setPath] = useState<"NORMAL" | "SPECIAL_NEEDS">("NORMAL");
  const [conditions, setConditions] = useState<string[]>([]);
  const [state, formAction, pending] = useActionState(
    addChildAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (!state.ok) return;
    formRef.current?.reset();
  }, [state.ok]);

  return (
    <section className="card" id="dash-add">
      <div className="row sp">
        <h2>{copy.title}</h2>
        <span className="pill">{design.moreTitle}</span>
      </div>
      <p className="sub">{design.moreHint}</p>

      <form ref={formRef} action={formAction} className="sk" style={{ marginTop: 16 }}>
        <input type="hidden" name="locale" value={locale} />

        <div className="row" style={{ flexWrap: "wrap" }}>
          <label className="sub" htmlFor="child-name">
            {copy.name}
          </label>
          <input
            id="child-name"
            name="name"
            type="text"
            required
            maxLength={60}
            className="search"
            style={{ width: "min(280px, 100%)" }}
          />
        </div>

        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="sub" style={{ marginBottom: 8 }}>
            {copy.pathLabel}
          </legend>
          <div className="row" style={{ flexWrap: "wrap" }}>
            {(["NORMAL", "SPECIAL_NEEDS"] as const).map((value) => (
              <label key={value} className={`pill${path === value ? " on" : ""}`}>
                <DashboardScribble
                  color={path === value ? "#FFFFFF" : "#7B2FE0"}
                />
                <input
                  type="radio"
                  name="path"
                  value={value}
                  checked={path === value}
                  onChange={() => setPath(value)}
                  className="sr-only"
                />
                <span className="relative">
                  {value === "NORMAL" ? copy.ordinary : copy.unordinary}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {path === "SPECIAL_NEEDS" && (
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="sub" style={{ marginBottom: 8 }}>
              {copy.conditionsLabel}
            </legend>
            <p className="sub">{copy.conditionsHint}</p>
            <div className="row" style={{ flexWrap: "wrap", marginTop: 10 }}>
              {copy.conditions.map((label) => {
                const selected = conditions.includes(label);
                return (
                  <label key={label} className={`pill${selected ? " on" : ""}`}>
                    <DashboardScribble
                      color={selected ? "#FFFFFF" : "#7B2FE0"}
                    />
                    <input
                      type="checkbox"
                      name="conditions"
                      value={label}
                      checked={selected}
                      onChange={() =>
                        setConditions((current) =>
                          current.includes(label)
                            ? current.filter((item) => item !== label)
                            : [...current, label],
                        )
                      }
                      className="sr-only"
                    />
                    <span className="relative">{label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}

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
            <span className="relative">{pending ? "…" : copy.submit}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
