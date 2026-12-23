"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Project, ProjectKind, ProjectPatch } from "@/lib/project-types";
import { PROJECT_CATEGORIES, PROJECT_STAGES } from "@/lib/project-types";
import { cn } from "@/lib/utils";
import { ProjectCover } from "./admin-projects-panel";
import { formatDate, formatRelativeTime } from "./admin-utils";

const FIELD =
  "w-full rounded-lg border border-white/15 bg-white/[0.03] px-3.5 text-sm text-white placeholder:text-obsidian-400 focus:outline-none focus:ring-1 focus:ring-accent/50";
const LABEL = "mb-2 block text-sm text-obsidian-300";

const KINDS: { id: ProjectKind; label: string }[] = [
  { id: "client", label: "Client work" },
  { id: "personal", label: "My reels" },
  { id: "studio", label: "My studio" },
];

function draftOf(project: Project | null, defaultKind: ProjectKind) {
  return {
    title: project?.title ?? "",
    client: project?.client ?? "",
    category: project?.category ?? "",
    next: project?.next ?? "",
    due: project?.due ?? "",
    kind: project?.kind ?? defaultKind,
    stage: project?.stage ?? ("active" as Project["stage"]),
  };
}

export function AdminProjectDrawer({
  project,
  defaultKind,
  busy,
  onSave,
  onCreated,
  onDelete,
  onClose,
}: {
  project: Project | null;
  defaultKind: ProjectKind;
  busy: boolean;
  /** Gives back the project's id once saved, or null if it was not. */
  onSave: (patch: ProjectPatch) => Promise<string | null>;
  onCreated: (id: string) => void;
  onDelete: (id: string) => Promise<void>;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(() => draftOf(project, defaultKind));
  const [ownCategory, setOwnCategory] = useState(
    () => Boolean(project?.category) && !PROJECT_CATEGORIES.includes(project?.category ?? "")
  );
  const [task, setTask] = useState("");
  const [note, setNote] = useState("");
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      before?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const saved = draftOf(project, defaultKind);
  const fields = ["title", "category", "client", "next", "due", "kind"] as const;
  const changed = fields.filter((f) => draft[f] !== saved[f]);
  const canSave = Boolean(draft.title.trim()) && (!project || changed.length > 0);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSave) return;
    if (!project) {
      const id = await onSave(draft);
      if (id) onCreated(id);
      return;
    }
    await onSave({
      id: project.id,
      ...Object.fromEntries(changed.map((f) => [f, draft[f]])),
    });
  }

  return (
    <>
      <motion.button
        type="button"
        aria-label="Close project"
        tabIndex={-1}
        className="fixed inset-0 z-50 !mt-0 bg-obsidian-950/75 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
      />
      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-label={project?.title ?? "New project"}
        className="fixed inset-y-0 right-0 z-[60] !mt-0 w-full max-w-lg overflow-y-auto overscroll-contain border-l border-white/10 bg-obsidian-900"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="fixed right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-obsidian-950/80 text-white hover:bg-obsidian-800"
        >
          <X className="h-4 w-4" />
        </button>

        {project?.cover ? (
          <ProjectCover project={project} className="aspect-video" sizes="512px" />
        ) : null}

        <div className="space-y-10 px-5 pb-12 pt-7 md:px-8">
          <div className={cn(!project?.cover && "pr-14")}>
            <h2 className="font-display text-3xl leading-tight text-white">
              {project?.title ?? "New project"}
            </h2>
            {project ? (
              <p className="mt-1.5 text-sm text-obsidian-300" title={formatDate(project.updatedAt)}>
                Updated {formatRelativeTime(project.updatedAt)}
              </p>
            ) : null}
          </div>

          <div role="group" aria-label="Stage" className="grid grid-cols-2 gap-2">
            {PROJECT_STAGES.map((s) => {
              const on = (project?.stage ?? draft.stage) === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={on}
                  disabled={busy}
                  onClick={() => {
                    setDraft((d) => ({ ...d, stage: s.id }));
                    if (project && !on) void onSave({ id: project.id, stage: s.id });
                  }}
                  className={cn(
                    "min-h-11 rounded-lg border text-sm transition-colors last:col-span-2",
                    on
                      ? "border-accent bg-accent/15 text-accent-soft"
                      : "border-white/15 text-obsidian-200 hover:border-white/30"
                  )}
                >
                  {s.label}
                </button>
              );
            })}
          </div>

          {project?.kind === "client" ? (
            <button
              type="button"
              role="switch"
              aria-checked={Boolean(project.onBoard)}
              disabled={busy}
              onClick={() => void onSave({ id: project.id, onBoard: !project.onBoard })}
              className="!mt-4 flex min-h-11 w-full items-center justify-between text-sm text-white disabled:opacity-60"
            >
              Client on board
              <span
                aria-hidden
                className={cn(
                  "relative h-6 w-11 rounded-full transition-colors",
                  project.onBoard ? "bg-accent" : "bg-white/20"
                )}
              >
                <span
                  className={cn(
                    "absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-obsidian-950 transition-transform",
                    project.onBoard && "translate-x-5"
                  )}
                />
              </span>
            </button>
          ) : null}

          {project ? (
            <div>
              <h3 className="font-display text-xl text-white">Steps</h3>
              <ul className="mt-3">
                {project.tasks.map((t) => (
                  <li key={t.id} className="group flex items-start">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={t.done}
                      disabled={busy}
                      onClick={() =>
                        void onSave({
                          id: project.id,
                          ...(t.done ? { reopenTasks: [t.id] } : { finishTasks: [t.id] }),
                        })
                      }
                      className="flex min-h-11 flex-1 items-start gap-3 py-2.5 text-left text-sm"
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                          t.done
                            ? "border-accent bg-accent text-obsidian-950"
                            : "border-white/30"
                        )}
                      >
                        {t.done ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
                      </span>
                      <span className={cn("pt-0.5", t.done ? "text-obsidian-400" : "text-white")}>
                        {t.text}
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void onSave({ id: project.id, removeTasks: [t.id] })}
                      aria-label={`Remove step: ${t.text}`}
                      className="flex h-11 w-11 shrink-0 items-center justify-center text-obsidian-500 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
              <form
                className="mt-2 flex gap-2"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (task.trim() && (await onSave({ id: project.id, addTasks: [task] }))) {
                    setTask("");
                  }
                }}
              >
                <input
                  value={task}
                  onChange={(e) => setTask(e.target.value)}
                  maxLength={200}
                  placeholder="Add a step"
                  aria-label="Add a step"
                  className={cn(FIELD, "h-11")}
                />
                <Button type="submit" variant="outline" size="sm" className="h-11" disabled={busy || !task.trim()}>
                  Add
                </Button>
              </form>
            </div>
          ) : null}

          <form onSubmit={(e) => void submit(e)} className="space-y-5">
            {project ? <h3 className="font-display text-xl text-white">Details</h3> : null}
            <div>
              <label htmlFor="project-title" className={LABEL}>Name</label>
              <input
                id="project-title"
                required
                maxLength={120}
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className={cn(FIELD, "h-12")}
              />
            </div>
            <div>
              <label htmlFor="project-category" className={LABEL}>Category</label>
              <select
                id="project-category"
                value={ownCategory ? "own" : draft.category}
                onChange={(e) => {
                  const own = e.target.value === "own";
                  setOwnCategory(own);
                  setDraft({ ...draft, category: own ? "" : e.target.value });
                }}
                className={cn(FIELD, "h-12 [color-scheme:dark]")}
              >
                <option value="">Choose one</option>
                {PROJECT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
                <option value="own">Write my own</option>
              </select>
              {ownCategory ? (
                <input
                  value={draft.category}
                  onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                  maxLength={40}
                  placeholder="Your category"
                  aria-label="Your category"
                  className={cn(FIELD, "mt-2 h-12")}
                />
              ) : null}
            </div>
            <div>
              <label htmlFor="project-next" className={LABEL}>What happens next</label>
              <textarea
                id="project-next"
                rows={2}
                maxLength={240}
                value={draft.next}
                onChange={(e) => setDraft({ ...draft, next: e.target.value })}
                className={cn(FIELD, "resize-none py-3")}
              />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="project-client" className={LABEL}>Client</label>
                <input
                  id="project-client"
                  maxLength={120}
                  value={draft.client}
                  onChange={(e) => setDraft({ ...draft, client: e.target.value })}
                  className={cn(FIELD, "h-12")}
                />
              </div>
              <div>
                <label htmlFor="project-due" className={LABEL}>Deadline</label>
                <input
                  id="project-due"
                  type="date"
                  value={draft.due}
                  onChange={(e) => setDraft({ ...draft, due: e.target.value })}
                  className={cn(FIELD, "h-12 [color-scheme:dark]")}
                />
              </div>
            </div>
            <div role="group" aria-label="Kind of project" className="flex flex-wrap gap-2">
              {KINDS.map((k) => (
                <button
                  key={k.id}
                  type="button"
                  aria-pressed={draft.kind === k.id}
                  onClick={() => setDraft({ ...draft, kind: k.id })}
                  className={cn(
                    "min-h-11 rounded-full border px-5 text-sm transition-colors",
                    draft.kind === k.id
                      ? "border-white/60 text-white"
                      : "border-white/15 text-obsidian-300 hover:border-white/30"
                  )}
                >
                  {k.label}
                </button>
              ))}
            </div>
            {canSave || !project ? (
              <Button type="submit" variant="primary" size="sm" disabled={busy || !canSave}>
                {project ? "Save changes" : "Add project"}
              </Button>
            ) : null}
          </form>

          {project ? (
            <div>
              <h3 className="font-display text-xl text-white">History</h3>
              <form
                className="mt-3 flex gap-2"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (note.trim() && (await onSave({ id: project.id, note }))) setNote("");
                }}
              >
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={500}
                  placeholder="Write a note"
                  aria-label="Write a note"
                  className={cn(FIELD, "h-11")}
                />
                <Button type="submit" variant="outline" size="sm" className="h-11" disabled={busy || !note.trim()}>
                  Save
                </Button>
              </form>
              <ol className="mt-5 space-y-4">
                {project.notes.map((n, i) => (
                  <li key={`${n.at}-${i}`} className="text-sm">
                    <p className="text-obsidian-100">{n.text}</p>
                    <p className="mt-0.5 text-xs text-obsidian-400" title={formatDate(n.at)}>
                      {n.by === "claude" ? "Claude" : "You"}, {formatRelativeTime(n.at)}
                    </p>
                  </li>
                ))}
              </ol>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (confirm(`Delete "${project.title}" from the list? This cannot be undone.`)) {
                    void onDelete(project.id);
                  }
                }}
                className="mt-10 min-h-11 text-sm text-red-300 hover:text-red-200"
              >
                Delete project
              </button>
            </div>
          ) : null}
        </div>
      </motion.aside>
    </>
  );
}
