import nodemailer from "nodemailer";
import { siteConfig } from "@/data/site";

/**
 * Sends client replies through the owner's own Gmail.
 * Needs GMAIL_USER (the address) and GMAIL_APP_PASSWORD (a 16-letter Google
 * "app password", never the normal Gmail password) on the Vercel project.
 */
function gmailLogin(): { user: string; pass: string } | null {
  const user = process.env["GMAIL_USER"]?.trim();
  const pass = process.env["GMAIL_APP_PASSWORD"]?.replace(/\s+/g, "");
  return user && pass ? { user, pass } : null;
}

export type GmailInfo = { connected: boolean; address: string };

export function getGmailInfo(): GmailInfo {
  const login = gmailLogin();
  return { connected: Boolean(login), address: login?.user ?? siteConfig.email };
}

export async function sendGmail(input: {
  to: string;
  subject: string;
  message: string;
}): Promise<void> {
  const login = gmailLogin();
  if (!login) throw new Error("Gmail is not connected yet.");

  const transport = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: login,
    connectionTimeout: 8_000,
    greetingTimeout: 8_000,
    socketTimeout: 12_000,
  });

  try {
    await transport.sendMail({
      from: { name: "Buzz Studio", address: login.user },
      to: { name: "", address: input.to },
      subject: input.subject,
      text: input.message,
    });
  } catch (err) {
    const code = (err as { code?: string }).code;
    console.error("Gmail send failed:", code ?? "unknown");
    throw new Error(
      code === "EAUTH"
        ? "Gmail refused the sign-in. Check GMAIL_USER and GMAIL_APP_PASSWORD on Vercel."
        : "Gmail could not confirm this email. Check your Gmail Sent folder before trying again."
    );
  }
}
