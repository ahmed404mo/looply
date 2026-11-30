import "server-only";

/**
 * Outbound mail. When SMTP_URL (a nodemailer transport URL such as
 * smtp://user:pass@host:587) is configured the message is really sent.
 *
 * When it is not configured:
 * - In production this is a configuration error and throws, so a password
 *   reset email never silently vanishes.
 * - In development the message (including any link) is logged server-side
 *   so work can proceed without mail credentials. Never surface the link
 *   in a UI response, and never log a message body outside development:
 *   reset links are bearer credentials.
 */

export type OutboundMail = {
  to: string;
  subject: string;
  text: string;
};

export async function sendMail(mail: OutboundMail): Promise<void> {
  const smtpUrl = process.env.SMTP_URL;
  if (!smtpUrl) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "[mail] SMTP_URL is not configured; refusing to drop email in production.",
      );
    }
    console.warn(
      "[mail] SMTP_URL is not configured; logging instead of sending (development only).",
      { to: mail.to, subject: mail.subject, body: mail.text },
    );
    return;
  }

  const { default: nodemailer } = await import("nodemailer");
  const transport = nodemailer.createTransport(smtpUrl);
  await transport.sendMail({
    from: process.env.MAIL_FROM ?? "Looply <no-reply@looply.app>",
    to: mail.to,
    subject: mail.subject,
    text: mail.text,
  });
}
