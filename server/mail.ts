import "server-only";

/**
 * Outbound mail. When SMTP_URL (a nodemailer transport URL such as
 * smtp://user:pass@host:587) is configured the message is really sent;
 * otherwise the link is logged server-side so development can proceed
 * without mail credentials. Never surface the link in a UI response.
 */

export type OutboundMail = {
  to: string;
  subject: string;
  text: string;
};

export async function sendMail(mail: OutboundMail): Promise<void> {
  const smtpUrl = process.env.SMTP_URL;
  if (!smtpUrl) {
    console.warn(
      "[mail] SMTP_URL is not configured; not sending real email.",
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
