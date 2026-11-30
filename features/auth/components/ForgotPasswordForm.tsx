"use client";

import ScribbleFillButton from "@/components/interactions/ScribbleFillButton";
import { requestResetAction } from "@/features/auth/server/actions";
import type { Locale } from "@/lib/i18n";
import { siteCopy } from "@/messages";
import { useActionState } from "react";
import AuthShell from "./AuthShell";

/** Asks for a reset link. The success message is always the same, whether or
 *  not the email is registered: no account enumeration. */
export default function ForgotPasswordForm({ locale }: { locale: Locale }) {
  const copy = siteCopy[locale].forgot;
  const [state, formAction, pending] = useActionState(requestResetAction, {});

  return (
    <AuthShell locale={locale}>
      <form action={formAction} className="lr-card" noValidate>
        <input type="hidden" name="locale" value={locale} />

        {state.ok ? (
          <div className="lr-heading">
            <p className="lr-eyebrow">{copy.eyebrow}</p>
            <h1>{copy.sentTitle}</h1>
            <p>{copy.sent}</p>
            <p className="lr-have-account">
              <a href={`/${locale}/login`}>{copy.back}</a>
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
                <label htmlFor="lr-email">{copy.email}</label>
                <div className="lr-input">
                  <input
                    id="lr-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    dir="ltr"
                  />
                </div>
                {state.fieldErrors?.email && (
                  <p role="alert" className="lr-error">
                    {state.fieldErrors.email}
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
                {pending ? copy.sending : copy.submit}
              </ScribbleFillButton>

              {state.message && !state.fieldErrors?.email && (
                <p role="alert" aria-live="polite" className="lr-error">
                  {state.message}
                </p>
              )}

              <p className="lr-have-account">
                <a href={`/${locale}/login`}>{copy.back}</a>
              </p>
            </div>
          </>
        )}
      </form>
    </AuthShell>
  );
}
