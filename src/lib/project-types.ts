/** active = working on now · waiting = pending · planned = future work */
export type ProjectStage = "active" | "waiting" | "planned" | "done" | "cancelled";
export type ProjectKind = "client" | "personal" | "studio";

export interface ProjectTask {
  id: string;
  text: string;
  done: boolean;
}

export interface ProjectNote {
  at: string;
  text: string;
  by: "you" | "claude";
}

export interface Project {
  id: string;
  title: string;
  kind: ProjectKind;
  /** One of PROJECT_CATEGORIES, or the owner's own words. */
  category?: string;
  client?: string;
  /** The client has said yes. */
  onBoard?: boolean;
  stage: ProjectStage;
  /** One short line: the next step, or what it is waiting for. */
  next?: string;
  /** YYYY-MM-DD */
  due?: string;
  tasks: ProjectTask[];
  notes: ProjectNote[];
  createdAt: string;
  updatedAt: string;
  doneAt?: string;
  /** The website order this project came from. */
  orderId?: string;
  /** Changes when a new picture is saved, so browsers fetch it again. */
  cover?: string;
}

export interface ProjectIdea {
  title: string;
  why: string;
  kind: ProjectKind;
  category?: string;
}

/** Written by Claude after looking over the work; never made up by the site. */
export interface StudioAdvice {
  at: string;
  report: string;
  improve: string[];
  ideas: ProjectIdea[];
}

export interface ProjectBook {
  projects: Project[];
  advice?: StudioAdvice;
  report: { enabled: boolean; lastSent?: string };
}

/** Everything is optional, so a small change never overwrites the rest. */
export interface ProjectPatch {
  id?: string;
  title?: string;
  kind?: ProjectKind;
  category?: string;
  client?: string;
  onBoard?: boolean;
  stage?: ProjectStage;
  next?: string;
  due?: string;
  /** YYYY-MM-DD, for work finished before it was added here. */
  doneOn?: string;
  orderId?: string;
  addTasks?: string[];
  /** Task ids or their exact text. */
  finishTasks?: string[];
  reopenTasks?: string[];
  removeTasks?: string[];
  note?: string;
}

export const PROJECT_STAGES: { id: ProjectStage; label: string }[] = [
  { id: "active", label: "Working on now" },
  { id: "waiting", label: "Pending" },
  { id: "planned", label: "Future work" },
  { id: "done", label: "Done" },
  { id: "cancelled", label: "Cancelled" },
];

export const PROJECT_CATEGORIES = [
  "Commercial shoots",
  "Fashion brands",
  "Food photography",
  "Food videography",
  "Music videos",
  "Cinematic reels",
  "Memes and skits",
  "Real estate",
  "Videography",
  "Photography",
  "Events",
  "Website and marketing",
];

/** Client work on one side; the owner's own reels and studio jobs on the other. */
export type ProjectSide = "client" | "mine";

export function sideOf(project: Project): ProjectSide {
  return project.kind === "client" ? "client" : "mine";
}

export function stageLabel(stage: ProjectStage): string {
  return PROJECT_STAGES.find((s) => s.id === stage)?.label ?? stage;
}
