/* eslint-disable @next/next/no-img-element -- static SVG logo */
import type { Locale } from "@/lib/i18n";
import { siteCopy } from "@/messages";
import "@/styles/site-footer.css";

/**
 * One footer for every public surface — landing, auth and 404. The copy and
 * Figma-derived classes are the same ones the registration screen has always
 * used, so the bottom of the site no longer changes between routes.
 */
export default function SiteFooter({ locale }: { locale: Locale }) {
  const copy = siteCopy[locale].create;

  return (
    <footer className="lr-footer">
      <div className="lr-footer__pattern" aria-hidden />
      <div className="lr-footer__brand"><img src="/brand/looply-logo-dark.svg" alt="Looply" style={{ height: 84, width: "auto", margin: "0 auto" }} /></div>
      <div className="lr-footer__tagline">{copy.footerTagline}</div>
      <div className="lr-footer__links">{copy.footerLinks}</div>
      <div className="lr-footer__copy">{copy.footerCopy}</div>
    </footer>
  );
}
