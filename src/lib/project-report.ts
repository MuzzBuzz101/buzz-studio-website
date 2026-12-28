import type { Project } from "@/lib/project-types";

/** The studio's working day, five hours ahead of UTC. */
const STUDIO_OFFSET_MS = 5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export function studioDay(date = new Date()): string {
  return new Date(date.getTime() + STUDIO_OFFSET_MS).toISOString().slice(0, 10);
}

export function daysUntil(day: string, now = new Date()): number {
  return Math.round((Date.parse(day) - Date.parse(studioDay(now))) / DAY_MS);
}

/** Still to be done: not finished and not called off. */
export function isOpen(project: Project): boolean {
  return project.stage !== "done" && project.stage !== "cancelled";
}

/** Different clients who have said yes and still have open work. */
export function clientsOnBoard(projects: Project[]): number {
  return new Set(
    projects
      .filter((p) => p.kind === "client" && p.onBoard && isOpen(p))
      .map((p) => (p.client || p.title).toLowerCase())
  ).size;
}

export function dueText(project: Project, now = new Date()): string | null {
  if (!project.due || !isOpen(project)) return null;
  const days = daysUntil(project.due, now);
  if (days < 0) return days === -1 ? "1 day late" : `${-days} days late`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  if (days < 7) return `Due in ${days} days`;
  return `Due ${new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(project.due))}`;
}

export function isLate(project: Project, now = new Date()): boolean {
  return Boolean(
    project.due && isOpen(project) && daysUntil(project.due, now) < 0
  );
}

/** Dated work first and soonest on top, then whatever moved most recently. */
export function byUrgency(a: Project, b: Project): number {
  if (a.due !== b.due) {
    if (!a.due) return 1;
    if (!b.due) return -1;
    return a.due < b.due ? -1 : 1;
  }
  return a.updatedAt < b.updatedAt ? 1 : -1;
}

export function groupProjects(projects: Project[]) {
  const pick = (stage: Project["stage"]) =>
    projects.filter((p) => p.stage === stage).sort(byUrgency);
  return {
    active: pick("active"),
    waiting: pick("waiting"),
    planned: pick("planned"),
    done: projects
      .filter((p) => p.stage === "done")
      .sort((a, b) => ((a.doneAt ?? "") < (b.doneAt ?? "") ? 1 : -1)),
    cancelled: pick("cancelled"),
  };
}

/** What to do first: late work, then deadlines, clients, and nearly finished jobs. */
export function startHere(
  projects: Project[],
  now = new Date()
): { project: Project; reason: string }[] {
  return projects
    .filter((p) => p.stage === "active" || p.stage === "waiting" || (p.due && isOpen(p)))
    .map((project) => {
      const left = project.tasks.filter((t) => !t.done).length;
      const progress = project.tasks.length ? 1 - left / project.tasks.length : 0;
      const days = project.due ? daysUntil(project.due, now) : null;
      const client = project.kind === "client";
      const score =
        (days === null ? 0 : days < 0 ? 100 - days : days <= 2 ? 80 : days <= 7 ? 50 : 5) +
        (client ? 30 : 0) +
        progress * 25 +
        (project.stage === "active" ? 5 : 0);
      const reason =
        days !== null && days <= 7
          ? `${dueText(project, now)}.`
          : client
            ? "A client is waiting for this."
            : left > 0 && left <= 2
              ? `Almost there, ${left} ${left === 1 ? "step" : "steps"} left.`
              : project.stage === "active"
                ? "Already moving, keep it going."
                : "Waiting for your answer.";
      return { project, reason, score };
    })
    .sort((a, b) => b.score - a.score || byUrgency(a.project, b.project))
    .slice(0, 3);
}

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

/** The one sentence at the top of the page. */
export function headline(projects: Project[]): string {
  const { active, waiting } = groupProjects(projects);
  const word = (n: number) => WORDS[n] ?? String(n);
  const first = `${word(active.length)} ${active.length === 1 ? "project" : "projects"} in motion`;
  if (!waiting.length) return `${first}, nothing pending.`;
  return `${first}, ${word(waiting.length).toLowerCase()} pending.`;
}
