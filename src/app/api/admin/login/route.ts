import { NextResponse } from "next/server";
import {
  adminCookieOptions,
  createAdminSessionToken,
  getAdminPassword,
  isAdminAuthConfigured,
} from "@/lib/admin-auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isAdminAuthConfigured()) {
    return NextResponse.json(
      {
        error:
          "Admin auth is not configured. Set ADMIN_PASSWORD and ADMIN_SECRET on the Vercel project (Production), then Redeploy and wait until Ready.",
      },
      { status: 503 }
    );
  }

  if (!rateLimit(`admin-login:${clientIp(request)}`, 8, 15 * 60_000)) {
    return NextResponse.json(
      { error: "Too many tries. Wait 15 minutes, then try again." },
      { status: 429 }
    );
  }

  let body: { password?: string };
  try {
    body = (await request.json()) as { password?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const password = typeof body.password === "string" ? body.password : "";
  const expected = getAdminPassword();

  if (!expected || password !== expected) {
    await new Promise((resolve) => setTimeout(resolve, 800));
    return NextResponse.json({ error: "Invalid password." }, { status: 401 });
  }

  const token = await createAdminSessionToken();
  const cookie = adminCookieOptions();
  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    ...cookie,
    value: token,
  });
  return response;
}
