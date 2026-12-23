"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
  Project,
  ProjectBook,
  ProjectPatch,
  ProjectSide,
  ProjectStage,
} from "@/lib/project-types";
import { PROJECT_CATEGORIES, PROJECT_STAGES, sideOf } from "@/lib/project-types";
import { clientsOnBoard, dueText, groupProjects, headline, isLate, startHere } from "@/lib/project-report";
import { cn } from "@/lib/utils";
import { AdminProjectDrawer } from "./admin-project-drawer";
import { formatRelativeTime } from "./admin-utils";

const STAGE_COLOR: Record<ProjectStage, string> = {
  active: "bg-accent",
  waiting: "bg-[#e08a5b]",
  planned: "bg-white/35",
  done: "bg-white/15",
  cancelled: "bg-red-300/50",
};

const SIDES: { id: "all" | ProjectSide; label: string }[] = [
  { id: "all", label: "All" },
  { id: "client", label: "Client work" },
  { id: "mine", label: "My work" },
];

const DONE_SHOWN = 8;

export function ProjectCover({
  project,
  className,
  sizes,
}: {
  project: Project;
  className?: string;
  sizes: string;
}) {
  return (
    <span className={cn("relative block overflow-hidden bg-obsidian-800", className)}>
      {project.cover ? (
        <Image
          src={`/api/admin/projects/cover?id=${project.id}&v=${project.cover}`}
          alt=""
          fill
          unoptimized
          sizes={sizes}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center font-display text-2xl italic text-white/25"
        >
          {project.title.charAt(0)}
        </span>
      )}
    </span>
  );
}

function Category({ project }: { project: Project }) {
  return project.category ? (
    <span className="block text-xs text-accent-soft/80">
      {project.category}
      {project.kind === "client" && project.onBoard ? ", client on board" : ""}
    </span>
  ) : null;
}

function Due({ project }: { project: Project }) {
  const text = dueText(project);
  if (!text) return null;
  return (
    <span className={cn("shrink-0 text-xs", isLate(project) ? "text-red-300" : "text-accent-soft")}>
      {text}
    </span>
  );
}

function Progress({ project }: { project: Project }) {
  const total = project.tasks.length;
  if (!total) return null;
  const done = project.tasks.filter((t) => t.done).length;
  return (
    <span className="mt-4 flex items-center gap-3">
      <span className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/10">
        <span
          className="block h-full rounded-full bg-accent transition-[width] duration-500"
          style={{ width: `${(done / total) * 100}%` }}
        />
      </span>
      <span className="text-xs tabular-nums text-obsidian-300">
        {done} of {total}
      </span>
    </span>
  );
}

function Section({
  stage,
  count,
  children,
}: {
  stage: ProjectStage;
  count: number;
  children: React.ReactNode;
}) {
  const label = PROJECT_STAGES.find((s) => s.id === stage)?.label;
  return (
    <section id={`stage-${stage}`} className="scroll-mt-44 md:scroll-mt-32">
      <h3 className="mb-5 flex items-center gap-3 font-display text-2xl text-white">
        <span className={cn("h-2 w-2 rounded-full", STAGE_COLOR[stage])} aria-hidden />
        {label}
        <span className="font-sans text-sm tabular-nums text-obsidian-400">{count}</span>
      </h3>
      {children}
    </section>
  );
}

export function AdminProjectsPanel({
  book,
  busy,
  onSave,
  onDelete,
  onReportChange,
}: {
  book: ProjectBook;
  busy: boolean;
  onSave: (patch: ProjectPatch) => Promise<string | null>;
  onDelete: (id: string) => Promise<boolean>;
  onReportChange: (enabled: boolean) => Promise<void>;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [showAllDone, setShowAllDone] = useState(false);

  const [side, setSide] = useState<"all" | ProjectSide>("all");

  const inSide = (id: "all" | ProjectSide) =>
    id === "all" ? book.projects : book.projects.filter((p) => sideOf(p) === id);
  const [category, setCategory] = useState<string | null>(null);
  const used = new Set(inSide(side).flatMap((p) => (p.category ? [p.category] : [])));
  const categories = [
    ...PROJECT_CATEGORIES.filter((c) => used.has(c)),
    ...Array.from(used).filter((c) => !PROJECT_CATEGORIES.includes(c)).sort(),
  ];
  // Moving the last project out of a category must not leave an empty page.
  const picked = category && used.has(category) ? category : null;
  const shown = inSide(side).filter((p) => !picked || p.category === picked);
  const groups = groupProjects(shown);
  const first = startHere(shown);
  const onBoard = clientsOnBoard(shown);
  const advice = book.advice;
  const ideas = (advice?.ideas ?? []).filter(
    (i) =>
      (side === "all" || (i.kind === "client") === (side === "client")) &&
      !book.projects.some((p) => p.title.toLowerCase() === i.title.toLowerCase())
  );
  const total = shown.length;
  const open = book.projects.find((p) => p.id === openId) ?? null;
  const doneShown = showAllDone ? groups.done : groups.done.slice(0, DONE_SHOWN);

  return (
    <div className="space-y-16">
      <div>
        <div
          role="group"
          aria-label="Which projects to show"
          className="flex gap-6 border-b border-white/10 sm:gap-8"
        >
          {SIDES.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={side === s.id}
              onClick={() => {
                setSide(s.id);
                setCategory(null);
                setShowAllDone(false);
              }}
              className={cn(
                "-mb-px min-h-11 border-b-2 pb-3 text-sm transition-colors sm:text-base",
                side === s.id
                  ? "border-accent text-white"
                  : "border-transparent text-obsidian-300 hover:text-white"
              )}
            >
              {s.label}
              <span className="ml-2 text-sm tabular-nums text-obsidian-400">
                {inSide(s.id).length}
              </span>
            </button>
          ))}
        </div>
        {categories.length ? (
          <div
            role="group"
            aria-label="Category"
            className="-mx-5 mt-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={picked === c}
                onClick={() => {
                  setCategory(picked === c ? null : c);
                  setShowAllDone(false);
                }}
                className={cn(
                  "min-h-10 shrink-0 rounded-full border px-4 text-sm transition-colors",
                  picked === c
                    ? "border-accent bg-accent/15 text-accent-soft"
                    : "border-white/15 text-obsidian-200 hover:border-white/30"
                )}
              >
                {c}
              </button>
            ))}
          </div>
        ) : null}
        <p className="mt-10 text-sm text-obsidian-300">
          {new Intl.DateTimeFormat("en-GB", {
            weekday: "long",
            day: "numeric",
            month: "long",
          }).format(new Date())}
        </p>
        <h2 className="mt-2 max-w-3xl text-balance font-display text-4xl leading-[1.1] text-white md:text-6xl">
          {total ? headline(shown) : "A clear desk."}
        </h2>

        {onBoard ? (
          <p className="mt-4 text-obsidian-200">
            {onBoard} {onBoard === 1 ? "client" : "clients"} on board
          </p>
        ) : null}

        {total ? (
          <div className="mt-10">
            <div className="flex h-1 gap-1" aria-hidden>
              {PROJECT_STAGES.map((s) =>
                groups[s.id].length && s.id !== "cancelled" ? (
                  <span
                    key={s.id}
                    className={cn("rounded-full", STAGE_COLOR[s.id])}
                    style={{ flexGrow: groups[s.id].length }}
                  />
                ) : null
              )}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:flex sm:gap-10">
              {PROJECT_STAGES.filter(
                (s) => s.id !== "cancelled" || groups.cancelled.length
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  disabled={!groups[s.id].length}
                  onClick={() =>
                    document
                      .getElementById(`stage-${s.id}`)
                      ?.scrollIntoView({ behavior: "smooth", block: "start" })
                  }
                  className="flex min-h-11 items-center gap-2.5 text-left text-sm text-obsidian-300 transition-colors enabled:hover:text-white"
                >
                  <span className={cn("h-2 w-2 rounded-full", STAGE_COLOR[s.id])} aria-hidden />
                  <span className="tabular-nums text-white">{groups[s.id].length}</span>
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <p className="mt-4 text-obsidian-300">Add your first project to begin.</p>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Button type="button" variant="primary" size="sm" onClick={() => setCreating(true)}>
            <Plus className="h-3.5 w-3.5" />
            New project
          </Button>
          <button
            type="button"
            role="switch"
            aria-checked={book.report.enabled}
            disabled={busy}
            onClick={() => void onReportChange(!book.report.enabled)}
            className="flex min-h-11 items-center gap-3 text-sm text-obsidian-200 disabled:opacity-60"
          >
            <span
              aria-hidden
              className={cn(
                "relative h-5 w-9 rounded-full transition-colors",
                book.report.enabled ? "bg-accent" : "bg-white/20"
              )}
            >
              <span
                className={cn(
                  "absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-obsidian-950 transition-transform",
                  book.report.enabled && "translate-x-4"
                )}
              />
            </span>
            Morning email
          </button>
        </div>
      </div>

      {first.length > 1 ? (
        <section>
          <h3 className="mb-6 font-display text-2xl text-white">Start here</h3>
          <ol className="grid gap-x-10 gap-y-7 md:grid-cols-3">
            {first.map(({ project, reason }, i) => (
              <li key={project.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(project.id)}
                  className="group flex w-full items-start gap-5 text-left"
                >
                  <span
                    aria-hidden
                    className="w-9 shrink-0 font-display text-5xl leading-none text-accent md:w-11 md:text-6xl"
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-xl text-white transition-colors group-hover:text-accent-soft">
                      {project.title}
                    </span>
                    <span className="mt-1 block text-sm text-accent-soft">{reason}</span>
                    {project.next ? (
                      <span className="mt-1 block text-sm leading-relaxed text-obsidian-200">
                        {project.next}
                      </span>
                    ) : null}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {groups.active.length ? (
        <Section stage="active" count={groups.active.length}>
          <ul
            className={cn(
              "grid gap-x-6 gap-y-10",
              groups.active.length > 1 && "sm:grid-cols-2",
              groups.active.length > 2 && "xl:grid-cols-3"
            )}
          >
            {groups.active.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(p.id)}
                  className={cn(
                    "group block w-full text-left",
                    groups.active.length === 1 &&
                      "md:grid md:grid-cols-[3fr_2fr] md:items-end md:gap-10"
                  )}
                >
                  <ProjectCover
                    project={p}
                    className="aspect-video rounded-xl"
                    sizes="(max-width: 768px) 100vw, 720px"
                  />
                  <span className="mt-4 block">
                    <Category project={p} />
                    <span className="mt-1 flex items-baseline justify-between gap-4">
                      <span
                        className={cn(
                          "font-display text-xl text-white",
                          groups.active.length === 1 && "md:text-4xl"
                        )}
                      >
                        {p.title}
                      </span>
                      <Due project={p} />
                    </span>
                    {p.next ? (
                      <span className="mt-1.5 block text-sm leading-relaxed text-obsidian-200">
                        {p.next}
                      </span>
                    ) : null}
                    <Progress project={p} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {groups.waiting.length ? (
        <Section stage="waiting" count={groups.waiting.length}>
          <ul className="divide-y divide-white/10 border-y border-white/10">
            {groups.waiting.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(p.id)}
                  className="group flex w-full items-center gap-4 py-4 text-left md:gap-6"
                >
                  <ProjectCover
                    project={p}
                    className="aspect-video w-24 shrink-0 rounded-md md:w-32"
                    sizes="128px"
                  />
                  <span className="min-w-0 flex-1">
                    <Category project={p} />
                    <span className="block font-display text-lg text-white">{p.title}</span>
                    {p.next ? (
                      <span className="mt-0.5 line-clamp-2 text-sm text-obsidian-200">
                        {p.next}
                      </span>
                    ) : null}
                    <span className="mt-1 block sm:hidden">
                      <Due project={p} />
                    </span>
                  </span>
                  <span className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
                    <Due project={p} />
                    <span className="text-xs text-obsidian-400">
                      {formatRelativeTime(p.updatedAt)}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {groups.planned.length ? (
        <Section stage="planned" count={groups.planned.length}>
          <ul className="grid gap-x-12 md:grid-cols-2">
            {groups.planned.map((p) => (
              <li key={p.id} className="border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setOpenId(p.id)}
                  className="group w-full py-5 text-left"
                >
                  <Category project={p} />
                  <span className="flex items-baseline justify-between gap-4">
                    <span className="font-display text-lg text-white transition-colors group-hover:text-accent-soft">
                      {p.title}
                    </span>
                    <Due project={p} />
                  </span>
                  {p.next ? (
                    <span className="mt-1 block text-sm text-obsidian-300">{p.next}</span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {advice && !picked ? (
        <section className="rounded-2xl bg-white/[0.04] p-6 md:p-10">
          <div className="grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16">
            <div>
              <h3 className="font-display text-2xl text-white">Studio report</h3>
              <p className="mt-1 text-xs text-obsidian-400">
                Written by Claude {formatRelativeTime(advice.at)}
              </p>
              <p className="mt-5 max-w-prose leading-relaxed text-obsidian-100">{advice.report}</p>
            </div>
            {advice.improve.length ? (
              <div>
                <h4 className="font-display text-xl text-white">How to improve</h4>
                <ul className="mt-4 divide-y divide-white/10">
                  {advice.improve.map((text) => (
                    <li key={text} className="py-3.5 text-sm leading-relaxed text-obsidian-100">
                      {text}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
          {ideas.length ? (
            <div className="mt-12">
              <h4 className="font-display text-xl text-white">Ideas for what comes next</h4>
              <ul className="mt-5 grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
                {ideas.map((idea) => (
                  <li key={idea.title} className="flex flex-col items-start">
                    <p className="text-xs text-accent-soft/80">{idea.category}</p>
                    <p className="mt-1 font-display text-lg text-white">{idea.title}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-obsidian-200">{idea.why}</p>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void onSave({
                          title: idea.title,
                          kind: idea.kind,
                          category: idea.category,
                          stage: "planned",
                          next: idea.why.slice(0, 240),
                        })
                      }
                      className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm text-accent-soft hover:text-accent disabled:opacity-60"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add to future work
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}

      {groups.done.length ? (
        <Section stage="done" count={groups.done.length}>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-4">
            {doneShown.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(p.id)}
                  className="group block w-full text-left"
                >
                  <ProjectCover
                    project={p}
                    className="aspect-video rounded-lg opacity-60 transition-opacity duration-300 group-hover:opacity-100"
                    sizes="(max-width: 768px) 50vw, 280px"
                  />
                  <span className="mt-2.5 block text-sm text-obsidian-100">{p.title}</span>
                  {p.doneAt ? (
                    <span className="text-xs text-obsidian-400">
                      {new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(
                        new Date(p.doneAt)
                      )}
                    </span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
          {groups.done.length > DONE_SHOWN ? (
            <button
              type="button"
              onClick={() => setShowAllDone((v) => !v)}
              className="mt-6 min-h-11 text-sm text-accent-soft hover:text-accent"
            >
              {showAllDone ? "Show fewer" : `Show all ${groups.done.length}`}
            </button>
          ) : null}
        </Section>
      ) : null}

      {groups.cancelled.length ? (
        <Section stage="cancelled" count={groups.cancelled.length}>
          <ul className="grid gap-x-12 md:grid-cols-2">
            {groups.cancelled.map((p) => (
              <li key={p.id} className="border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setOpenId(p.id)}
                  className="w-full py-4 text-left text-obsidian-300 transition-colors hover:text-white"
                >
                  <span className="block font-display text-lg">{p.title}</span>
                  {p.next ? <span className="mt-0.5 block text-sm">{p.next}</span> : null}
                </button>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <AnimatePresence>
        {open || creating ? (
          <AdminProjectDrawer
            key={open?.id ?? "new"}
            project={open}
            defaultKind={side === "mine" ? "personal" : "client"}
            busy={busy}
            onSave={onSave}
            onCreated={(id) => {
              setCreating(false);
              setOpenId(id);
            }}
            onDelete={async (id) => {
              if (await onDelete(id)) setOpenId(null);
            }}
            onClose={() => {
              setOpenId(null);
              setCreating(false);
            }}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}
