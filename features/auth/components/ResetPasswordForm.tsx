"use client";

import ScribbleFillButton from "@/components/interactions/ScribbleFillButton";
import { resetPasswordAction } from "@/features/auth/server/actions";
import type { Locale } from "@/lib/i18n";
import { siteCopy } from "@/messages";
import { useActionState, useState } from "react";
import AuthShell from "./AuthShell";

const IMG = "/register/img/";

/** Lands from the emailed link: the token rides along as a hidden field. */
export default function ResetPasswordForm({
  locale,
  token,
}: {
  locale: Locale;
  token: string;
}) {
  const copy = siteCopy[locale].reset;
  const [state, formAction, pending] = useActionState(resetPasswordAction, {});
  const [showPassword, setShowPassword] = useState(false);

  return (
    <AuthShell locale={locale}>
      <form action={formAction} className="lr-card" noValidate>
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="token" value={token} />

        {state.ok ? (
          <div className="lr-heading">
            <p className="lr-eyebrow">{copy.eyebrow}</p>
            <h1>{copy.doneTitle}</h1>
            <p>{copy.done}</p>
            <p className="lr-have-account">
              <a href={`/${locale}/login`}>{copy.signIn}</a>
            </p>
          </div>
        ) : (
          <>
            <div className="lr-heading">
              <p className="lr-eyebrow">{copy.eyebrow}</p>
              <h1>{copy.title}</h1>
              <p>{copy.description}</p>
            </div>

            <div className="lr-details">
              <div className="lr-field">
                <label htmlFor="lr-password">{copy.password}</label>
                <div className="lr-input">
                  <input
                    id="lr-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="lr-show"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-pressed={showPassword}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- static Figma asset */}
                    <img src={`${IMG}eye.svg`} alt="" />
                    {showPassword ? copy.hide : copy.show}
                  </button>
                </div>
                <p className="lr-terms">{copy.passwordHint}</p>
                {state.fieldErrors?.password && (
                  <p role="alert" className="lr-error">
                    {state.fieldErrors.password}
                  </p>
                )}
              </div>

              <div className="lr-field">
                <label htmlFor="lr-confirm">{copy.confirm}</label>
                <div className="lr-input">
                  <input
                    id="lr-confirm"
                    name="confirm"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                  />
                </div>
                {state.fieldErrors?.confirm && (
                  <p role="alert" className="lr-error">
                    {state.fieldErrors.confirm}
                  </p>
                )}
              </div>
            </div>

            <div className="lr-actions">
              <ScribbleFillButton
                type="submit"
                color="#5b1fb0"
                plate="#7b2fe0"
                ink="#ffffff"
                duration={0.5}
                className="lr-submit"
                disabled={pending}
              >
                {pending ? copy.saving : copy.submit}
              </ScribbleFillButton>

              {state.message && (
                <p role="alert" aria-live="polite" className="lr-error">
                  {state.message}
                </p>
              )}
            </div>
          </>
        )}
      </form>
    </AuthShell>
  );
}
