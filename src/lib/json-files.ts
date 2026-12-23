import { promises as fs } from "fs";
import path from "path";
import {
  BlobNotFoundError,
  BlobPreconditionFailedError,
  get,
  head,
  list,
  put,
} from "@vercel/blob";

/**
 * Small JSON files on Vercel Blob (production) or in ./data (localhost).
 *
 * Two rules keep saved data safe:
 *  - "missing" and "could not be read" are different. Only a file that really
 *    does not exist reads as null; any other problem throws, so a failed read
 *    can never be saved back as an empty file.
 *  - a changed file is only saved if nobody else saved it in between.
 */

type BlobAccess = "public" | "private";
type Loaded = { data: unknown; etag?: string };

const LOCAL_DATA_DIR = path.join(process.cwd(), "data");
const MAX_ATTEMPTS = 6;

class ConflictError extends Error {}

export function hasBlobToken(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

/** Private Blob stores require access:'private' (default). Set BLOB_ACCESS=public only for public stores. */
export function getBlobAccess(): BlobAccess {
  const value = process.env.BLOB_ACCESS?.trim().toLowerCase();
  return value === "public" ? "public" : "private";
}

export function blobToken() {
  return process.env.BLOB_READ_WRITE_TOKEN;
}

/** "admin/store.json" lives at data/admin-store.json on localhost, "admin/orders/x.json" at data/admin-orders/x.json. */
function localPath(pathname: string): string {
  return path.join(LOCAL_DATA_DIR, pathname.replace(/^admin\//, "admin-"));
}

function strongEtag(etag: string | undefined): string | undefined {
  return etag ? etag.replace(/^W\//, "") : undefined;
}

async function load(pathname: string): Promise<Loaded | null> {
  if (!hasBlobToken()) {
    try {
      return { data: JSON.parse(await fs.readFile(localPath(pathname), "utf8")) };
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw err;
    }
  }

  const token = blobToken();
  if (getBlobAccess() === "private") {
    const result = await get(pathname, {
      access: "private",
      useCache: false,
      token,
    });
    if (!result) return null;
    if (result.statusCode !== 200) {
      throw new Error("Saved data could not be read. Please try again.");
    }
    return {
      data: await new Response(result.stream).json(),
      etag: strongEtag(result.blob.etag),
    };
  }

  try {
    const meta = await head(pathname, { token });
    const res = await fetch(`${meta.url}?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) {
      throw new Error("Saved data could not be read. Please try again.");
    }
    return { data: await res.json(), etag: strongEtag(meta.etag) };
  } catch (err) {
    if (err instanceof BlobNotFoundError) return null;
    throw err;
  }
}

async function save(
  pathname: string,
  data: unknown,
  previous: Loaded | null
): Promise<void> {
  const body = JSON.stringify(data, null, 2);

  if (!hasBlobToken()) {
    const target = localPath(pathname);
    await fs.mkdir(path.dirname(target), { recursive: true });
    if (!previous) {
      await fs.writeFile(target, body, { encoding: "utf8", flag: "wx" });
      return;
    }
    const temp = `${target}.${crypto.randomUUID()}.tmp`;
    await fs.writeFile(temp, body, "utf8");
    await fs.rename(temp, target);
    return;
  }

  if (previous && !previous.etag) {
    throw new Error("Saved data has no version. Nothing was changed.");
  }

  try {
    await put(pathname, body, {
      access: getBlobAccess(),
      addRandomSuffix: false,
      allowOverwrite: Boolean(previous),
      ...(previous ? { ifMatch: previous.etag } : {}),
      contentType: "application/json",
      token: blobToken(),
    });
  } catch (err) {
    const takenByOther =
      err instanceof BlobPreconditionFailedError ||
      (!previous && err instanceof Error && /already exists/i.test(err.message));
    if (takenByOther) throw new ConflictError();
    throw err;
  }
}

export async function readJson(pathname: string): Promise<unknown | null> {
  return (await load(pathname))?.data ?? null;
}

/** Save a brand new file. Fails instead of replacing an existing one. */
export async function createJson(pathname: string, data: unknown): Promise<void> {
  await save(pathname, data, null);
}

const queues = new Map<string, Promise<unknown>>();

/** Read, change and save one file. Starts again if someone else saved it first. */
export function updateJson<T>(
  pathname: string,
  change: (current: unknown | null) => T | Promise<T>
): Promise<T> {
  const run = async () => {
    for (let attempt = 1; ; attempt++) {
      const previous = await load(pathname);
      const next = await change(previous ? previous.data : null);
      try {
        await save(pathname, next, previous);
        return next;
      } catch (err) {
        if (!(err instanceof ConflictError)) throw err;
        if (attempt >= MAX_ATTEMPTS) {
          throw new Error("This was being changed elsewhere. Please try again.");
        }
        await new Promise((resolve) =>
          setTimeout(resolve, attempt * 40 + Math.random() * 120)
        );
      }
    }
  };

  const result = (queues.get(pathname) ?? Promise.resolve()).then(run, run);
  const settled = result.catch(() => undefined);
  queues.set(pathname, settled);
  void settled.then(() => {
    if (queues.get(pathname) === settled) queues.delete(pathname);
  });
  return result;
}

/** Every JSON file under a folder such as "admin/orders/". */
export async function readJsonFolder(prefix: string): Promise<unknown[]> {
  let pathnames: string[] = [];

  if (hasBlobToken()) {
    let cursor: string | undefined;
    do {
      const page = await list({ prefix, cursor, limit: 1000, token: blobToken() });
      pathnames.push(...page.blobs.map((b) => b.pathname));
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
  } else {
    try {
      pathnames = (await fs.readdir(localPath(prefix))).map((n) => prefix + n);
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
    }
  }

  pathnames = pathnames.filter((p) => p.endsWith(".json"));
  const out: unknown[] = [];
  for (let i = 0; i < pathnames.length; i += 12) {
    const batch = await Promise.all(pathnames.slice(i, i + 12).map(readJson));
    out.push(...batch.filter((item) => item !== null));
  }
  return out;
}
