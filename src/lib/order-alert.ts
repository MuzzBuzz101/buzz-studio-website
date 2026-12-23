import { siteConfig } from "@/data/site";
import type { AdminOrder } from "@/lib/admin-types";
import { getGmailInfo, sendGmail } from "@/lib/gmail";
import { formatVideoLength } from "@/lib/utils";

/** The client is waiting for the form to finish, so a slow Gmail is not waited for. */
const MAX_WAIT_MS = 7_000;

function orderAlertText(order: AdminOrder): string {
  return [
    `Name: ${order.name}`,
    `Email: ${order.email}`,
    order.phone ? `Phone: ${order.phone}` : null,
    order.inquiryType ? `Project: ${order.inquiryType}` : null,
    order.videoLength ? `Video length: ${formatVideoLength(order.videoLength)}` : null,
    "",
    order.message || "No message.",
    "",
    `Open it in your admin page: ${siteConfig.url}/admin`,
    "Replying to this email writes to the client.",
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}

/** Emails the owner about a saved order. Never throws: the order is already safe. */
export async function sendOrderAlert(order: AdminOrder): Promise<void> {
  const gmail = getGmailInfo();
  if (!gmail.connected) return;

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const title = [order.name, order.inquiryType].filter(Boolean).join(", ");
    await Promise.race([
      sendGmail({
        to: gmail.address,
        replyTo: order.email,
        subject: `New order: ${title}`.replace(/\s+/g, " ").slice(0, 150),
        message: orderAlertText(order),
      }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("timed out")), MAX_WAIT_MS);
      }),
    ]);
  } catch (err) {
    console.error(
      `Order ${order.id} is saved, but its alert was not confirmed:`,
      err instanceof Error ? err.message : "unknown"
    );
  } finally {
    clearTimeout(timer);
  }
}
