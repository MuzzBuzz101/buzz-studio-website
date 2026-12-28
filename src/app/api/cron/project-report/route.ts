import { NextResponse } from "next/server";
import { siteConfig } from "@/data/site";
import { listOrders } from "@/lib/admin-store";
import { getGmailInfo, sendGmail } from "@/lib/gmail";
import { HERO_CID, planMorning, renderMorning } from "@/lib/morning-email";
import { studioDay } from "@/lib/project-report";
import { claimReport, readCover, releaseReport } from "@/lib/project-store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * Called once a morning by Vercel (vercel.json). Safe to be called by anyone:
 * it only ever writes to the owner, at most once a day, and answers nothing useful.
 */
export async function GET(request: Request) {
  const secret = process.env["CRON_SECRET"];
  const allowed = secret
    ? request.headers.get("authorization") === `Bearer ${secret}`
    : (request.headers.get("user-agent") ?? "").startsWith("vercel-cron/");
  if (!allowed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const gmail = getGmailInfo();
  if (!gmail.connected) return NextResponse.json({ ok: true });

  const today = studioDay();
  try {
    const book = await claimReport(today);
    if (!book) return NextResponse.json({ ok: true });
    try {
      const orders = await listOrders();
      const plan = planMorning(book, orders.filter((o) => o.status === "new").length);
      // A missing picture must never stop the email.
      const jpeg = plan.hero?.cover
        ? await readCover(plan.hero.id, plan.hero.cover).catch(() => null)
        : null;
      await sendGmail({
        to: gmail.address,
        ...renderMorning(plan, `${siteConfig.url}/admin`, Boolean(jpeg)),
        ...(jpeg ? { picture: { cid: HERO_CID, jpeg } } : {}),
      });
    } catch (err) {
      await releaseReport(today);
      throw err;
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
