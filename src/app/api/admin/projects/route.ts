import { NextResponse } from "next/server";
import {
  deleteProject,
  getProjectBook,
  ProjectInputError,
  saveProjects,
  setReportEnabled,
} from "@/lib/project-store";
import type { ProjectPatch } from "@/lib/project-types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Signed-in owner only (see middleware). */
function failed(err: unknown) {
  return err instanceof ProjectInputError
    ? NextResponse.json({ error: err.message }, { status: 400 })
    : NextResponse.json(
        { error: "Your projects could not be reached. Nothing was changed." },
        { status: 500 }
      );
}

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    return body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export async function GET() {
  try {
    return NextResponse.json(await getProjectBook());
  } catch (err) {
    return failed(err);
  }
}

export async function POST(request: Request) {
  const body = await readBody(request);
  if (!body) return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  try {
    const { book, changed } = await saveProjects([body as ProjectPatch], "you");
    return NextResponse.json({ ...book, changedId: changed[0]?.id });
  } catch (err) {
    return failed(err);
  }
}

export async function PATCH(request: Request) {
  const body = await readBody(request);
  if (typeof body?.reportEnabled !== "boolean") {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  try {
    return NextResponse.json(await setReportEnabled(body.reportEnabled));
  } catch (err) {
    return failed(err);
  }
}

export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing project id." }, { status: 400 });
  try {
    return NextResponse.json(await deleteProject(id));
  } catch (err) {
    return failed(err);
  }
}
