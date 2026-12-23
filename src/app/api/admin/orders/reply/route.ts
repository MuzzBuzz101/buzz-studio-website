import { NextResponse } from "next/server";
import { addOrderReply, getOrder } from "@/lib/admin-store";
import { getGmailInfo, sendGmail } from "@/lib/gmail";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

/** Signed-in owner only (see middleware). The email always goes to the order's own address. */
export async function POST(request: Request) {
  if (!getGmailInfo().connected) {
    return NextResponse.json(
      { error: "Gmail is not connected yet. Use Open in Gmail instead." },
      { status: 503 }
    );
  }

  let body: { id?: unknown; subject?: unknown; message?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id : "";
  const subject =
    typeof body.subject === "string"
      ? body.subject.replace(/\s+/g, " ").trim().slice(0, 200)
      : "";
  const message =
    typeof body.message === "string" ? body.message.trim().slice(0, 10_000) : "";
  if (!id || !subject || !message) {
    return NextResponse.json(
      { error: "Write a subject and a message first." },
      { status: 400 }
    );
  }

  try {
    const order = await getOrder(id);
    await sendGmail({ to: order.email, subject, message });
  } catch (err) {
    const error = err instanceof Error ? err.message : "The email was not sent.";
    return NextResponse.json({ error }, { status: 502 });
  }

  // The email has gone. A failure from here on must not look like "not sent".
  try {
    const order = await addOrderReply(id, { subject, message });
    return NextResponse.json({ ok: true, order });
  } catch {
    return NextResponse.json({ ok: true, saved: false });
  }
}
