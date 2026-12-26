import { NextResponse } from "next/server";
import { changeSheets, getSheets, SheetInputError } from "@/lib/sheet-store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Signed-in owner only (see middleware). */
function failed(err: unknown) {
  return err instanceof SheetInputError
    ? NextResponse.json({ error: err.message }, { status: 400 })
    : NextResponse.json(
        { error: "Your sheets could not be reached. Nothing was changed." },
        { status: 500 }
      );
}

export async function GET() {
  try {
    return NextResponse.json(await getSheets());
  } catch (err) {
    return failed(err);
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  try {
    return NextResponse.json(await changeSheets([body as Record<string, unknown>]));
  } catch (err) {
    return failed(err);
  }
}
