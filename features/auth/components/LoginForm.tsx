"use client";

import ScribbleFillButton from "@/components/interactions/ScribbleFillButton";
import { homeForRole } from "@/features/auth/roles";
import type { Locale } from "@/lib/i18n";
import { siteCopy } from "@/messages";
import { useRouter } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { useState, type FormEvent } from "react";
import AuthShell from "./AuthShell";

const IMG = "/register/img/";

/** Sign-in uses the exact Figma auth shell as registration; only this card's
 *  contents change. The credentials/session logic is unchanged. */
export default function LoginForm({ locale }: { locale: Locale }) {
  const copy = siteCopy[locale].login;
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    if (result?.error) {
      setError(copy.error);
      setLoading(false);
      return;
    }

    const session = await getSession();
    router.push(homeForRole(session?.user?.role ?? "PARENT", locale));
    router.refresh();
  }

  return (
    <AuthShell locale={locale}>
      <form onSubmit={handleSubmit} className="lr-card lr-card--login" noValidate>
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
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
          </div>

          <div className="lr-field">
            <label htmlFor="lr-password">{copy.password}</label>
            <div className="lr-input">
              <input
                id="lr-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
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
            disabled={loading}
          >
            {loading
              ? locale === "en"
                ? "Signing in…"
                : "بتسجّل الدخول…"
              : copy.submit}
          </ScribbleFillButton>

          {error && (
            <p role="alert" aria-live="polite" className="lr-error">
              {error}
            </p>
          )}

          <a className="lr-forgot" href={`/${locale}/forgot-password`}>
            {copy.forgot}
          </a>

          <p className="lr-have-account">
            {copy.hint}{" "}
            <a href={`/${locale}/register`}>{copy.hintLink}</a>
          </p>
          <p className="lr-terms">{copy.note}</p>
        </div>
      </form>
    </AuthShell>
  );
}
