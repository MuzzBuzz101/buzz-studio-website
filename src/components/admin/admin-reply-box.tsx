"use client";

import { useState } from "react";
import { ExternalLink, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AdminOrder } from "@/lib/admin-types";
import type { GmailInfo } from "@/lib/gmail";
import { formatDate } from "./admin-utils";

const FIELD =
  "w-full rounded-xl border border-white/12 bg-white/[0.03] px-4 text-sm text-white placeholder:text-obsidian-500 focus:outline-none focus:ring-1 focus:ring-accent/40";

/** Write to a client: sends through Gmail, or opens the same email in Gmail. */
export function AdminReplyBox({
  order,
  gmail,
  onSend,
}: {
  order: AdminOrder;
  gmail: GmailInfo | null;
  onSend: (id: string, subject: string, message: string) => Promise<boolean>;
}) {
  const firstName = order.name.split(/\s+/)[0] ?? order.name;
  const greeting = `Hi ${firstName},\n\n`;
  const [subject, setSubject] = useState(
    `Re: ${order.inquiryType || "your inquiry"} — Buzz Studio`
  );
  const [message, setMessage] = useState(greeting);
  const [sending, setSending] = useState(false);

  const written =
    Boolean(subject.trim()) &&
    Boolean(message.trim()) &&
    message.trim() !== greeting.trim();
  const connected = Boolean(gmail?.connected);

  const gmailUrl = `https://mail.google.com/mail/?${new URLSearchParams({
    view: "cm",
    fs: "1",
    ...(gmail ? { authuser: gmail.address } : {}),
    to: order.email,
    su: subject,
    body: message,
  }).toString()}`;

  async function send() {
    setSending(true);
    const sent = await onSend(order.id, subject, message);
    if (sent) setMessage(greeting);
    setSending(false);
  }

  return (
    <section className="mt-8 border-t border-white/10 pt-6" aria-label="Reply">
      {order.replies?.length ? (
        <div className="mb-6">
          <h3 className="text-[11px] uppercase tracking-widest2 text-obsidian-400">
            Sent replies
          </h3>
          <ul className="mt-3 space-y-3">
            {order.replies.map((reply) => (
              <li
                key={reply.id}
                className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
              >
                <p className="text-sm text-white">{reply.subject}</p>
                <p className="mt-0.5 text-xs text-obsidian-400">
                  {formatDate(reply.sentAt)}
                </p>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-obsidian-200">
                  {reply.message}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <h3 className="text-[11px] uppercase tracking-widest2 text-obsidian-400">
        Reply by email
      </h3>
      <div className="mt-3 space-y-3">
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          maxLength={200}
          disabled={sending}
          aria-label="Subject"
          className={`${FIELD} h-11`}
        />
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={10000}
          rows={8}
          disabled={sending}
          aria-label="Message"
          className={`${FIELD} resize-y py-3 leading-relaxed`}
        />
        <div className="flex flex-wrap gap-2">
          {connected ? (
            <Button
              size="sm"
              disabled={!written || sending}
              onClick={() => void send()}
            >
              {sending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              {sending ? "Sending…" : "Send"}
            </Button>
          ) : null}
          <Button size="sm" variant={connected ? "outline" : "primary"} asChild>
            <a href={gmailUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-3.5 w-3.5" />
              Open in Gmail
            </a>
          </Button>
        </div>
        <p className="text-xs leading-relaxed text-obsidian-400">
          {connected
            ? `Sends to ${order.email} from ${gmail?.address}. Their answer arrives in your Gmail.`
            : "Open in Gmail fills in the email for you to send from there. To send from this page, connect Gmail in your Vercel settings."}
        </p>
      </div>
    </section>
  );
}
