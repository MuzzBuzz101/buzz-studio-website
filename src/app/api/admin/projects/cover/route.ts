import { readCover } from "@/lib/project-store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Signed-in owner only (see middleware). Each version of a picture never changes. */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  try {
    const jpeg = await readCover(params.get("id") ?? "", params.get("v") ?? "");
    if (!jpeg) return new Response("Not found", { status: 404 });
    return new Response(Buffer.from(jpeg), {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "private, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Could not be read", { status: 500 });
  }
}
