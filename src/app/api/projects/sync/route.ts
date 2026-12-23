import { NextResponse } from "next/server";
import { getProjectBook, ProjectInputError, saveAdvice, saveCover, saveProjects } from "@/lib/project-store";
import { isFromStudio } from "@/lib/project-sync";
import type { ProjectPatch, StudioAdvice } from "@/lib/project-types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_BODY = 1_000_000;

/** Signed updates from the studio computer. Projects only, and it cannot delete. */
export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) {
    return NextResponse.json({ error: "Too large." }, { status: 413 });
  }
  const raw = await request.text();
  if (raw.length > MAX_BODY) {
    return NextResponse.json({ error: "Too large." }, { status: 413 });
  }
  if (!isFromStudio(raw, request.headers.get("x-buzz-time"), request.headers.get("x-buzz-signature"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = JSON.parse(raw) as {
      save?: ProjectPatch[];
      advice?: Partial<StudioAdvice>;
      cover?: { id: string; jpeg: string };
    };
    if (body.cover) {
      return NextResponse.json({ project: await saveCover(body.cover.id, body.cover.jpeg) });
    }
    if (body.advice) {
      return NextResponse.json({ advice: await saveAdvice(body.advice) });
    }
    if (Array.isArray(body.save) && body.save.length) {
      return NextResponse.json(await saveProjects(body.save, "claude"));
    }
    return NextResponse.json({ book: await getProjectBook() });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof ProjectInputError ? err.message : "Nothing was saved." },
      { status: err instanceof ProjectInputError ? 400 : 500 }
    );
  }
}
