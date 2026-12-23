import { createJson, readJson, updateJson } from "@/lib/json-files";
import type {
  Project,
  ProjectBook,
  ProjectKind,
  ProjectNote,
  ProjectPatch,
  ProjectStage,
  StudioAdvice,
} from "@/lib/project-types";
import { stageLabel } from "@/lib/project-types";

const BOOK = "admin/projects.json";
const MAX_PROJECTS = 500;
const MAX_TASKS = 60;
const MAX_NOTES = 40;

const STAGES: ProjectStage[] = ["active", "waiting", "planned", "done", "cancelled"];
const KINDS: ProjectKind[] = ["client", "personal", "studio"];
const ID = /^[a-z0-9][a-z0-9-]{0,79}$/;

/** A mistake in what was sent, safe to show to the person who sent it. */
export class ProjectInputError extends Error {}

function asBook(data: unknown): ProjectBook {
  if (data === null) return { projects: [], report: { enabled: true } };
  const book = data as Partial<ProjectBook>;
  if (!Array.isArray(book.projects)) {
    throw new Error("The project list could not be read. Nothing was changed.");
  }
  return { ...book, projects: book.projects, report: book.report ?? { enabled: true } };
}

function line(value: unknown, max: number): string {
  return typeof value === "string"
    ? value.replace(/\s+/g, " ").trim().slice(0, max)
    : "";
}

function lines(value: unknown, max = 200): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw new ProjectInputError("That must be a list.");
  return value.map((v) => line(v, max)).filter(Boolean).slice(0, MAX_TASKS);
}

function day(value: unknown): string | undefined {
  if (value === undefined) return undefined;
  const text = line(value, 10);
  if (text && (!/^\d{4}-\d{2}-\d{2}$/.test(text) || Number.isNaN(Date.parse(text)))) {
    throw new ProjectInputError("Write the date as year-month-day.");
  }
  return text;
}

function slug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}

export function applyPatch(
  book: ProjectBook,
  patch: ProjectPatch,
  by: ProjectNote["by"],
  now = new Date().toISOString()
): { book: ProjectBook; project: Project } {
  if (patch.id !== undefined && !(typeof patch.id === "string" && ID.test(patch.id))) {
    throw new ProjectInputError("That project id is not valid.");
  }
  if (patch.stage !== undefined && !STAGES.includes(patch.stage)) {
    throw new ProjectInputError("That stage does not exist.");
  }
  if (patch.kind !== undefined && !KINDS.includes(patch.kind)) {
    throw new ProjectInputError("That kind of project does not exist.");
  }
  const due = day(patch.due);
  const doneOn = day(patch.doneOn);

  const old = patch.id
    ? book.projects.find((p) => p.id === patch.id)
    : patch.orderId
      ? book.projects.find((p) => p.orderId === patch.orderId)
      : undefined;
  const title = line(patch.title, 120) || old?.title;
  if (!title) throw new ProjectInputError("Give the project a name.");
  if (!old && book.projects.length >= MAX_PROJECTS) {
    throw new ProjectInputError("The project list is full.");
  }

  let id = old?.id ?? patch.id;
  if (!id) {
    const base = slug(title) || "project";
    id = base;
    for (let n = 2; book.projects.some((p) => p.id === id); n++) id = `${base}-${n}`;
  }

  const stage = patch.stage ?? old?.stage ?? "planned";
  const project: Project = {
    ...(old ?? { createdAt: now, notes: [], tasks: [] }),
    id,
    title,
    kind: patch.kind ?? old?.kind ?? "client",
    stage,
    updatedAt: now,
  };
  if (patch.client !== undefined) project.client = line(patch.client, 120) || undefined;
  if (patch.category !== undefined) {
    project.category = line(patch.category, 40) || undefined;
  }
  if (typeof patch.onBoard === "boolean") project.onBoard = patch.onBoard;
  if (patch.next !== undefined) project.next = line(patch.next, 240) || undefined;
  if (due !== undefined) project.due = due || undefined;
  if (patch.orderId && !old) project.orderId = line(patch.orderId, 80);
  if (stage === "done") {
    project.doneAt = doneOn ? `${doneOn}T12:00:00.000Z` : (old?.doneAt ?? now);
  }
  else delete project.doneAt;

  const finish = lines(patch.finishTasks);
  const reopen = lines(patch.reopenTasks);
  const remove = lines(patch.removeTasks);
  const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
  const names = (list: string[], t: { id: string; text: string }) =>
    list.some((x) => x === t.id || same(x, t.text));

  const tasks = project.tasks.map((t) => ({ ...t }));
  for (const text of lines(patch.addTasks)) {
    if (tasks.length < MAX_TASKS && !tasks.some((t) => same(t.text, text))) {
      tasks.push({ id: crypto.randomUUID().slice(0, 8), text, done: false });
    }
  }
  project.tasks = tasks
    .filter((t) => !names(remove, t))
    .map((t) =>
      names(finish, t) ? { ...t, done: true } : names(reopen, t) ? { ...t, done: false } : t
    );

  const notes: ProjectNote[] = [];
  if (Boolean(project.onBoard) !== Boolean(old?.onBoard)) {
    notes.push({ at: now, text: project.onBoard ? "Client on board" : "Client not on board", by });
  }
  const text = line(patch.note, 500);
  if (text) notes.push({ at: now, text, by });
  if (old && old.stage !== stage) {
    notes.push({ at: now, text: `Moved to ${stageLabel(stage)}`, by });
  }
  project.notes = [...notes, ...project.notes].slice(0, MAX_NOTES);

  return {
    project,
    book: {
      ...book,
      projects: old
        ? book.projects.map((p) => (p.id === id ? project : p))
        : [...book.projects, project],
    },
  };
}

export async function getProjectBook(): Promise<ProjectBook> {
  return asBook(await readJson(BOOK));
}

/** All changes are saved together, or none are. */
export async function saveProjects(
  patches: ProjectPatch[],
  by: ProjectNote["by"]
): Promise<{ book: ProjectBook; changed: Project[] }> {
  let changed: Project[] = [];
  const book = await updateJson(BOOK, (data) => {
    changed = [];
    let next = asBook(data);
    for (const patch of patches) {
      const result = applyPatch(next, patch, by);
      next = result.book;
      changed.push(result.project);
    }
    return next;
  });
  return { book, changed };
}

export async function saveAdvice(input: Partial<StudioAdvice>): Promise<StudioAdvice> {
  const report = line(input.report, 900);
  const ideas = Array.isArray(input.ideas) ? input.ideas : [];
  if (!report) throw new ProjectInputError("The report is empty.");
  const advice: StudioAdvice = {
    at: new Date().toISOString(),
    report,
    improve: lines(input.improve, 300).slice(0, 6),
    ideas: ideas
      .map((i) => ({
        title: line(i?.title, 120),
        why: line(i?.why, 300),
        kind: KINDS.includes(i?.kind) ? i.kind : ("personal" as const),
        category: line(i?.category, 40) || undefined,
      }))
      .filter((i) => i.title)
      .slice(0, 8),
  };
  await updateJson(BOOK, (data) => ({ ...asBook(data), advice }));
  return advice;
}

export async function deleteProject(id: string): Promise<ProjectBook> {
  return updateJson(BOOK, (data) => {
    const book = asBook(data);
    return { ...book, projects: book.projects.filter((p) => p.id !== id) };
  });
}

export async function setReportEnabled(enabled: boolean): Promise<ProjectBook> {
  return updateJson(BOOK, (data) => {
    const book = asBook(data);
    return { ...book, report: { ...book.report, enabled } };
  });
}

class NothingToSend extends Error {}

/** Marks today's report as sent first, so two calls can never send it twice. */
export async function claimReport(today: string): Promise<ProjectBook | null> {
  try {
    return await updateJson(BOOK, (data) => {
      const book = asBook(data);
      if (!book.report.enabled || book.report.lastSent === today || !book.projects.length) {
        throw new NothingToSend();
      }
      return { ...book, report: { ...book.report, lastSent: today } };
    });
  } catch (err) {
    if (err instanceof NothingToSend) return null;
    throw err;
  }
}

export async function releaseReport(today: string): Promise<void> {
  await updateJson(BOOK, (data) => {
    const book = asBook(data);
    if (book.report.lastSent !== today) return book;
    return { ...book, report: { enabled: book.report.enabled } };
  });
}

/** Pictures are kept in their own files so the list stays small and quick. */
export async function saveCover(id: string, jpeg: string): Promise<Project> {
  if (!ID.test(id)) throw new ProjectInputError("That project id is not valid.");
  if (
    typeof jpeg !== "string" ||
    jpeg.length > 400_000 ||
    !/^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(jpeg)
  ) {
    throw new ProjectInputError("The picture must be a small JPEG.");
  }
  if (!(await getProjectBook()).projects.some((p) => p.id === id)) {
    throw new ProjectInputError("That project does not exist.");
  }
  const version = crypto.randomUUID().slice(0, 8);
  await createJson(`admin/project-covers/${id}-${version}.json`, { jpeg });
  let saved: Project | undefined;
  await updateJson(BOOK, (data) => {
    const book = asBook(data);
    return {
      ...book,
      projects: book.projects.map((p) =>
        p.id === id ? (saved = { ...p, cover: version }) : p
      ),
    };
  });
  if (!saved) throw new ProjectInputError("That project does not exist.");
  return saved;
}

export async function readCover(id: string, version: string): Promise<Uint8Array | null> {
  if (!ID.test(id) || !/^[a-f0-9]{8}$/.test(version)) return null;
  const data = (await readJson(`admin/project-covers/${id}-${version}.json`)) as {
    jpeg?: string;
  } | null;
  return data?.jpeg ? new Uint8Array(Buffer.from(data.jpeg, "base64")) : null;
}
