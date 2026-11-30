"use client";

import DashboardScribble from "@/features/auth/components/DashboardScribble";
import {
  deleteChildAction,
  updateChildAction,
} from "@/features/children/server/actions";
import type { AddChildState, ChildPath } from "@/features/children/types";
import { explorerContent } from "@/features/explorer/content";
import type { Locale } from "@/lib/i18n";
import { useActionState, useState } from "react";

const INITIAL_STATE: AddChildState = {};

/**
 * Per-explorer edit panel on the parent dashboard: rename, switch the
 * learning path, adjust the needs, or remove the explorer. Rendered as a
 * details/summary so the card stays calm until the parent asks for it.
 */
export default function EditChildForm({
  locale,
  child,
}: {
  locale: Locale;
  child: {
    id: string;
    name: string;
    path: ChildPath;
    conditions: string | null;
  };
}) {
  const copy = explorerContent[locale].dashboard.add;
  const [path, setPath] = useState<ChildPath>(child.path);
  const [conditions, setConditions] = useState<string[]>(
    child.conditions ? child.conditions.split(", ").filter(Boolean) : [],
  );
  const [state, formAction, pending] = useActionState(
    updateChildAction,
    INITIAL_STATE,
  );
  const [deleteState, deleteAction, deleting] = useActionState(
    deleteChildAction,
    INITIAL_STATE,
  );

  return (
    <details className="dash-add-details" style={{ marginTop: 10 }}>
      <summary className="pill">
        <span className="relative">{copy.editTitle}</span>
      </summary>
      <form action={formAction} className="sk" style={{ marginTop: 12 }}>
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="childId" value={child.id} />

        <div className="row" style={{ flexWrap: "wrap" }}>
          <label className="sub" htmlFor={`edit-name-${child.id}`}>
            {copy.name}
          </label>
          <input
            id={`edit-name-${child.id}`}
            name="name"
            type="text"
            required
            maxLength={60}
            defaultValue={child.name}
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

        <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
          <button type="submit" disabled={pending} className="btn">
            <DashboardScribble color="#FFFFFF" />
            <span className="relative">{pending ? "…" : copy.editSubmit}</span>
          </button>
        </div>
      </form>

      <form
        action={deleteAction}
        style={{ marginTop: 10 }}
        onSubmit={(event) => {
          if (
            !window.confirm(copy.deleteConfirm.replace("{name}", child.name))
          ) {
            event.preventDefault();
          }
        }}
      >
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="childId" value={child.id} />
        {deleteState.message && (
          <p role="status" aria-live="polite" className="sub">
            {deleteState.message}
          </p>
        )}
        <button type="submit" disabled={deleting} className="pill">
          <span className="relative">
            {deleting ? "…" : copy.deleteLabel}
          </span>
        </button>
      </form>
    </details>
  );
}
