"use client";

import { registerAction } from "@/features/auth/server/actions";
import type { RegisterField, RegisterState } from "@/features/auth/types";
import ScribbleFillButton from "@/components/interactions/ScribbleFillButton";
import type { Locale } from "@/lib/i18n";
import { homeForRole } from "@/features/auth/roles";
import { siteCopy } from "@/messages";
import { useRouter } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { useActionState, useEffect, useRef, useState } from "react";
import AuthShell from "./AuthShell";

const IMG = "/register/img/";

const CONDITIONS = [
  { labelKey: 0, icon: "star.svg" },
  { labelKey: 1, icon: "infinity.svg" },
  { labelKey: 2, icon: "ear.svg" },
  { labelKey: 3, icon: "leaf.svg" },
  { labelKey: 4, icon: "bolt.svg" },
  { labelKey: 5, icon: "eye.svg" },
] as const;

const INITIAL_STATE: RegisterState = {};

/** Stepper star: a real SVG icon (brand sun yellow) instead of a ★ glyph. */
function StarGlyph() {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      style={{ display: "inline-block", verticalAlign: "-0.08em" }}
    >
      <path d="M12 2.6l2.9 6.24 6.87.72-5.1 4.66 1.36 6.76L12 17.77l-6.03 3.21 1.36-6.76-5.1-4.66 6.87-.72z" />
    </svg>
  );
}

/** The Figma "Create account" screen: the shared illustrated auth shell plus
 *  the registration card. Typical and special-need states share one page. */
export default function CreateAccount({ locale }: { locale: Locale }) {
  const copy = siteCopy[locale].create;
  const router = useRouter();

  const [regState, formAction, pending] = useActionState(
    registerAction,
    INITIAL_STATE,
  );
  const [parentName, setParentName] = useState("");
  const [childName, setChildName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [path, setPath] = useState<"NORMAL" | "SPECIAL_NEEDS" | "PRIVATE">("NORMAL");
  const [conditions, setConditions] = useState<string[]>([]);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  // The form is one <form> (one submit, one server action) shown as two
  // screens: step 1 = parent details, step 2 = the child. Sections are hidden
  // with the `hidden` attribute, so every input stays mounted and keeps its
  // value for the single submit.
  const [step, setStep] = useState<1 | 2>(1);
  const cardRef = useRef<HTMLFormElement>(null);
  // Switching screens keeps the scroll where the old screen put it; bring
  // the card's top back into view so step 2 starts at its heading.
  function goToStep(next: 1 | 2) {
    setStep(next);
    requestAnimationFrame(() => {
      const card = cardRef.current;
      if (!card) return;
      // The site nav is sticky, so land the card just below it.
      const navH =
        document.querySelector<HTMLElement>(".site-nav")?.getBoundingClientRect().height ?? 0;
      const top = card.getBoundingClientRect().top + window.scrollY - navH - 16;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    });
  }

  const busy = pending || signingIn;
  const errorFor = (field: RegisterField) => regState.fieldErrors?.[field];
  const isInvalid = (field: RegisterField) => Boolean(errorFor(field));

  const step1Done =
    parentName.trim().length > 0 && /.+@.+\..+/.test(email) && password.length >= 8;

  // A server-side field error on step 1 (like a taken email) must bring the
  // parent back to step 1, where the field actually is. Adjusted during
  // render (React's derived-state pattern), not in an effect.
  const [seenErrors, setSeenErrors] = useState(regState.fieldErrors);
  if (regState.fieldErrors !== seenErrors) {
    setSeenErrors(regState.fieldErrors);
    const errors = regState.fieldErrors;
    if (errors && (errors.name || errors.email || errors.password)) setStep(1);
  }

  // Auto sign-in once the account exists, then straight to the role's
  // home (parents land on their dashboard). The attempt is guarded by a
  // ref, NOT by the signingIn state: the previous version listed
  // signingIn among the effect's dependencies and cancelled itself —
  // setSigningIn(true) re-ran the effect, its cleanup flipped the
  // cancelled flag, and the redirect after `await signIn(...)` was
  // silently dropped. The account was created (and even signed in),
  // but the parent stayed stuck on this screen's "created" message.
  const signInStartedRef = useRef(false);
  useEffect(() => {
    if (!regState.ok || authError || signInStartedRef.current) return;
    signInStartedRef.current = true;
    setSigningIn(true);
    (async () => {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (result?.error) {
        setAuthError(siteCopy[locale].signup.signInError);
        setSigningIn(false);
        return;
      }
      const session = await getSession();
      router.push(homeForRole(session?.user?.role ?? "PARENT", locale));
      router.refresh();
    })();
  }, [regState.ok, authError, email, password, locale, router]);

  useEffect(() => {
    if (!regState.fieldErrors || Object.keys(regState.fieldErrors).length === 0) return;
    const bad = document.querySelector<HTMLElement>(".lr-card [aria-invalid='true']");
    bad?.scrollIntoView({ block: "center", behavior: "smooth" });
    bad?.focus({ preventScroll: true });
  }, [regState]);

  const stage = regState.ok ? 3 : step;

  function toggleCondition(label: string) {
    setConditions((current) =>
      current.includes(label)
        ? current.filter((item) => item !== label)
        : [...current, label],
    );
  }

  return (
    <AuthShell locale={locale}>
      <form action={formAction} className="lr-card" noValidate ref={cardRef}>
        <input type="hidden" name="locale" value={locale} />

        <div className="lr-heading">
          <p className="lr-eyebrow">{copy.eyebrow}</p>
          <h1>{copy.title}</h1>
          <p>{copy.description}</p>
        </div>

        <div className="lr-path" data-step={stage} style={{ "--i": stage - 1 } as React.CSSProperties}>
          <ol>
            {[1, 2].map((n) => (
              <li key={n} className={stage > n ? "is-done" : stage === n ? "is-now" : ""} aria-current={stage === n ? "step" : undefined}>
                <span className="lr-stone">
                  {/* eslint-disable-next-line @next/next/no-img-element -- existing map art */}
                  <img src={`/explorer-kidz/map/stone-${n}.png`} alt="" />
                  <b>{stage > n ? <StarGlyph /> : n}</b>
                </span>
                <span className="lr-path__label">{n === 1 ? copy.step1Title : copy.step2Title}</span>
              </li>
            ))}
            <li className={stage === 3 ? "is-now lr-path__goal" : "lr-path__goal"}>
              <span className="lr-stone"><b><StarGlyph /></b></span>
              <span className="lr-path__label">{copy.goal}</span>
            </li>
          </ol>
          <div className="lr-path__boy" aria-hidden><i key={stage} className="lr-path__sprite" /></div>
        </div>

        <section className="lr-step" aria-labelledby="lr-step1" hidden={step !== 1}>
          <header className="lr-step__head">
            <span className="lr-step__n" aria-hidden>1</span>
            <div>
              <p className="lr-step__kicker">{copy.step1Kicker}</p>
              <h2 id="lr-step1">{copy.step1Title}</h2>
            </div>
          </header>
          <div className="lr-details">
            <div className="lr-field">
              <label htmlFor="lr-parent-name">{copy.parentName}</label>
              <div className={`lr-input ${isInvalid("name") ? "is-invalid" : ""}`}>
                <input
                  id="lr-parent-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  aria-invalid={isInvalid("name")}
                  aria-describedby={
                    isInvalid("name") ? "lr-parent-name-error" : undefined
                  }
                  value={parentName}
                  onChange={(event) => setParentName(event.target.value)}
                />
              </div>
              {errorFor("name") && (
                <span id="lr-parent-name-error" className="lr-error">
                  {errorFor("name")}
                </span>
              )}
            </div>

          <div className="lr-field">
            <label htmlFor="lr-email">{copy.email}</label>
            <div className={`lr-input ${isInvalid("email") ? "is-invalid" : ""}`}>
              <input
                id="lr-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                dir="ltr"
                aria-invalid={isInvalid("email")}
                aria-describedby={
                  isInvalid("email") ? "lr-email-error" : undefined
                }
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            {errorFor("email") && (
              <span id="lr-email-error" className="lr-error">
                {errorFor("email")}
              </span>
            )}
          </div>

          <div className="lr-field">
            <label htmlFor="lr-password">{copy.password}</label>
            <div
              className={`lr-input ${isInvalid("password") ? "is-invalid" : ""}`}
            >
              <input
                id="lr-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                required
                aria-invalid={isInvalid("password")}
                aria-describedby={
                  isInvalid("password") ? "lr-password-error" : undefined
                }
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
            {errorFor("password") ? (
              <span id="lr-password-error" className="lr-error">
                {errorFor("password")}
              </span>
            ) : (
              <p className="lr-hint">{copy.passwordHint}</p>
            )}
          </div>
          </div>
        </section>

        <section className="lr-step" aria-labelledby="lr-step2" hidden={step !== 2}>
          <header className="lr-step__head">
            <span className="lr-step__n" aria-hidden>2</span>
            <div>
              <p className="lr-step__kicker">{copy.step2Kicker}</p>
              <h2 id="lr-step2">{copy.step2Title}</h2>
            </div>
          </header>
          <div className="lr-details">
            <div className="lr-field">
              <label htmlFor="lr-child-name">{copy.childName}</label>
              <div
                className={`lr-input ${isInvalid("childName") ? "is-invalid" : ""}`}
              >
                <input
                  id="lr-child-name"
                  name="childName"
                  type="text"
                  required
                  aria-invalid={isInvalid("childName")}
                  aria-describedby={
                    isInvalid("childName") ? "lr-child-name-error" : undefined
                  }
                  value={childName}
                  onChange={(event) => setChildName(event.target.value)}
                />
              </div>
              {errorFor("childName") ? (
                <span id="lr-child-name-error" className="lr-error">
                  {errorFor("childName")}
                </span>
              ) : (
                <p className="lr-hint">{copy.nicknameHint}</p>
              )}
            </div>
          </div>
        <div className="lr-preferences">
          <h2>{copy.learnerTitle}</h2>
          <p className="lr-hint">{copy.learnerNote}</p>
          <input type="hidden" name="path" value={path === "SPECIAL_NEEDS" ? "SPECIAL_NEEDS" : "NORMAL"} />
          <div className="lr-choices" role="radiogroup" aria-label={copy.learnerTitle}>
            <button
              type="button"
              role="radio"
              aria-checked={path === "NORMAL"}
              className={`lr-choice ${path === "NORMAL" ? "is-selected" : ""}`}
              onClick={() => setPath("NORMAL")}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- static Figma asset */}
              <img src={`${IMG}sun.svg`} alt="" />
              <span>{copy.typical}</span>
              {/* eslint-disable-next-line @next/next/no-img-element -- static Figma asset */}
              <img
                src={`${IMG}${path === "NORMAL" ? "radio-selected.svg" : "radio-unselected.svg"}`}
                alt=""
              />
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={path === "SPECIAL_NEEDS"}
              className={`lr-choice ${path === "SPECIAL_NEEDS" ? "is-selected" : ""}`}
              onClick={() => setPath("SPECIAL_NEEDS")}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- static Figma asset */}
              <img src={`${IMG}heart.svg`} alt="" />
              <span>{copy.special}</span>
              {/* eslint-disable-next-line @next/next/no-img-element -- static Figma asset */}
              <img
                src={`${IMG}${path === "SPECIAL_NEEDS" ? "radio-selected.svg" : "radio-unselected.svg"}`}
                alt=""
              />
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={path === "PRIVATE"}
              className={`lr-choice ${path === "PRIVATE" ? "is-selected" : ""}`}
              onClick={() => setPath("PRIVATE")}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- static Figma asset */}
              <img src={`${IMG}star.svg`} alt="" />
              <span>{copy.preferNot}</span>
              {/* eslint-disable-next-line @next/next/no-img-element -- static Figma asset */}
              <img
                src={`${IMG}${path === "PRIVATE" ? "radio-selected.svg" : "radio-unselected.svg"}`}
                alt=""
              />
            </button>
          </div>

          <div
            className={`lr-conditions ${path === "SPECIAL_NEEDS" ? "is-open" : ""}`}
            aria-hidden={path !== "SPECIAL_NEEDS"}
          >
            <div className="lr-conditions__inner">
              <h2>{copy.conditionsTitle}</h2>
              <p className="lr-conditions__hint">{copy.conditionsHint}</p>
              <div
                className={`lr-condition-list ${
                  isInvalid("conditions") ? "is-invalid" : ""
                }`}
                aria-invalid={isInvalid("conditions")}
                aria-describedby={
                  isInvalid("conditions") ? "lr-conditions-error" : undefined
                }
              >
                {CONDITIONS.map(({ labelKey, icon }) => {
                  const label = copy.conditions[labelKey];
                  const selected = conditions.includes(label);
                  return (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={selected}
                      className={`lr-condition ${selected ? "is-selected" : ""}`}
                      onClick={() => toggleCondition(label)}
                      disabled={path !== "SPECIAL_NEEDS"}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- static Figma asset */}
                      <img src={`${IMG}${icon}`} alt="" />
                      <span>{label}</span>
                      {selected && (
                        <input type="hidden" name="conditions" value={label} />
                      )}
                      {/* eslint-disable-next-line @next/next/no-img-element -- static Figma asset */}
                      <img className="lr-check" src={`${IMG}check.svg`} alt="" />
                    </button>
                  );
                })}
              </div>
              {errorFor("conditions") && (
                <span id="lr-conditions-error" className="lr-error">
                  {errorFor("conditions")}
                </span>
              )}
              <p className="lr-conditions__note">{copy.conditionsNote}</p>
            </div>
          </div>
        </div>
        </section>


        <div className="lr-actions" hidden={step !== 1}>
          <ScribbleFillButton
            type="button"
            color="#5b1fb0"
            plate="#7b2fe0"
            ink="#ffffff"
            duration={0.5}
            className="lr-submit"
            disabled={!step1Done}
            onClick={() => goToStep(2)}
          >
            {copy.continue}
          </ScribbleFillButton>

          <p className="lr-have-account">
            {copy.haveAccount}{" "}
            <a href={`/${locale}/login`}>{copy.signIn}</a>
          </p>
        </div>

        <div className="lr-actions" hidden={step !== 2}>
          <div className="lr-consent">
            <label className="lr-consent__row">
              <input
                id="lr-consent"
                type="checkbox"
                name="consent"
                aria-invalid={isInvalid("consent")}
                aria-describedby={isInvalid("consent") ? "lr-consent-error" : undefined}
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
              />
              <span>{copy.consent}</span>
            </label>
            {errorFor("consent") && (
              <span id="lr-consent-error" className="lr-error">
                {errorFor("consent")}
              </span>
            )}
          </div>

          <div className="lr-stepnav">
            <button
              type="button"
              className="lr-back"
              onClick={() => goToStep(1)}
              disabled={busy}
            >
              <span className="lr-back__arrow" aria-hidden>←</span> {copy.back}
            </button>
          </div>

          <ScribbleFillButton
            type="submit"
            color="#5b1fb0"
            plate="#7b2fe0"
            ink="#ffffff"
            duration={0.5}
            className="lr-submit"
            disabled={busy}
          >
            {busy ? copy.submitting : copy.submit}
          </ScribbleFillButton>

          {regState.ok && signingIn && !authError && (
            <p role="status" className="lr-success">
              {copy.created}
            </p>
          )}

          {(regState.message || authError) && (
            <p role="alert" className="lr-error">
              {authError ?? regState.message}
            </p>
          )}

          <p className="lr-trust">{copy.trust}</p>
        </div>
      </form>
    </AuthShell>
  );
}
