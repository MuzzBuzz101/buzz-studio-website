import type { Project, ProjectBook } from "@/lib/project-types";
import { byUrgency, daysUntil, dueText, isOpen, startHere, studioDay } from "@/lib/project-report";

/** The picture at the top travels inside the email, because covers need a sign-in. */
export const HERO_CID = "today@buzzstudio";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

interface Row {
  title: string;
  line: string;
  late?: boolean;
}

interface Section {
  name: string;
  rows: Row[];
  more: number;
}

export interface MorningPlan {
  day: string;
  label: string;
  title: string;
  line: string;
  hero?: Project;
  orders: number;
  sections: Section[];
  coming: { when: string; title: string }[];
}

interface Dated {
  days: number;
  when: string;
  title: string;
  project?: Project;
}

/** Steps written as "28 Dec: Reel name" are the posting plan. */
function datedSteps(projects: Project[], now: Date): Dated[] {
  const year = Number(studioDay(now).slice(0, 4));
  return projects
    .filter(isOpen)
    .flatMap((p) => p.tasks)
    .filter((t) => !t.done)
    .flatMap((t) => {
      const m = /^(\d{1,2}) ([A-Za-z]{3})[a-z]*: (.+)$/.exec(t.text);
      const month = m ? MONTHS.indexOf(m[2]!.toLowerCase()) : -1;
      if (!m || month < 0) return [];
      // No year is written, so take the one that lands closest to today.
      const days = [year - 1, year, year + 1]
        .map((y) =>
          daysUntil(new Date(Date.UTC(y, month, Number(m[1]))).toISOString().slice(0, 10), now)
        )
        .sort((a, b) => Math.abs(a) - Math.abs(b))[0]!;
      const title = m[3]!.replace(/, version \d+$/i, "");
      return [
        {
          days,
          when: `${m[1]} ${m[2]}`,
          title,
          project: projects.find((p) => p.title.toLowerCase() === title.toLowerCase()),
        },
      ];
    })
    .sort((a, b) => a.days - b.days);
}

const ASKS_OK = /\s*Waiting for your (OK|feedback)[^.]*\./i;

function toRow(project: Project, now: Date, ready = false): Row {
  const next = project.next ?? "";
  return {
    title: project.title,
    line: [dueText(project, now), ready ? next.replace(ASKS_OK, "") : next]
      .filter(Boolean)
      .join(". "),
    late: Boolean(project.due && daysUntil(project.due, now) < 0),
  };
}

export function planMorning(book: ProjectBook, orders: number, now = new Date()): MorningPlan {
  const dated = datedSteps(book.projects, now);
  const today = dated.find((d) => d.days === 0);
  const missed = dated.filter((d) => d.days < 0);
  const first = startHere(book.projects, now)[0]?.project;
  const hero = today ? today.project : first;

  // The plan itself is shown as "today" and "coming up", so it needs no line of its own.
  const isPlan = (p: Project) =>
    p.tasks.some((t) => !t.done && dated.some((d) => t.text.startsWith(`${d.when}: `)));
  const wasMissed = (p: Project) => missed.some((d) => d.project?.id === p.id);
  const rest = book.projects
    .filter((p) => p.id !== hero?.id && !isPlan(p) && !wasMissed(p))
    .filter((p) => p.stage === "active" || p.stage === "waiting" || (p.due && isOpen(p)))
    .sort(byUrgency);

  // Clients who said yes come before possible ones.
  const clients = rest
    .filter((p) => p.kind === "client")
    .sort((a, b) => Number(Boolean(b.onBoard)) - Number(Boolean(a.onBoard)));
  const mine = rest.filter((p) => p.kind !== "client");
  const ready = mine.filter((p) => ASKS_OK.test(p.next ?? ""));
  const other = mine.filter((p) => !ready.includes(p));

  const section = (name: string, list: Project[], max: number, isReady = false): Section => ({
    name,
    rows: list.slice(0, max).map((p) => toRow(p, now, isReady)),
    more: Math.max(0, list.length - max),
  });

  return {
    day: new Intl.DateTimeFormat("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "UTC",
    }).format(new Date(studioDay(now))),
    label: today ? "Post today" : "Start here",
    title: today?.title ?? first?.title ?? "Nothing waiting today",
    line: hero?.next ?? "",
    ...(hero ? { hero } : {}),
    orders,
    sections: [
      {
        name: "Did these go out?",
        rows: missed.slice(-2).map((d) => ({ title: d.title, line: `Planned for ${d.when}.` })),
        more: Math.max(0, missed.length - 2),
      },
      section("Clients", clients, 4),
      section("Ready for your OK", ready, 3, true),
      section("Needs something from you", other, 3),
    ].filter((s) => s.rows.length),
    coming: dated.filter((d) => d.days > 0).slice(0, 3).map(({ when, title }) => ({ when, title })),
  };
}

const esc = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const FONT = "'Avenir Next',Avenir,'Segoe UI','Helvetica Neue',Helvetica,Arial,sans-serif";
const INK = "#0a0a0a";
const SOFT = "#5f5d58";
const LINE = "#e6e4df";

/** Tables, inline styles and bgcolor only: mail programs drop most other CSS. */
export function renderMorning(plan: MorningPlan, adminUrl: string, withPicture: boolean) {
  const projectsUrl = `${adminUrl}?tab=projects`;
  const orders = plan.orders
    ? `${plan.orders} new ${plan.orders === 1 ? "order" : "orders"} to answer`
    : "";
  const subject = `${plan.day}: ${plan.label === "Post today" ? "post " : ""}${plan.title}`;

  const rowHtml = (r: Row, last: boolean) => `
<tr><td style="padding:14px 0;${last ? "" : `border-bottom:1px solid ${LINE};`}">
<div style="font-size:17px;line-height:1.35;font-weight:600;color:${INK}">${esc(r.title)}</div>
${r.line ? `<div style="font-size:15px;line-height:1.5;color:${r.late ? "#a3341f" : SOFT};padding-top:2px">${esc(r.line)}</div>` : ""}
</td></tr>`;

  const sectionHtml = (s: Section) => `
<tr><td style="padding:36px 24px 0">
<div style="font-size:22px;line-height:1.25;font-weight:500;letter-spacing:-0.01em;color:${INK};padding-bottom:6px">${esc(s.name)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${s.rows
    .map((r, i) => rowHtml(r, i === s.rows.length - 1 && !s.more))
    .join("")}${
    s.more
      ? `<tr><td style="padding:14px 0"><a href="${esc(projectsUrl)}" style="font-size:15px;color:${SOFT};text-decoration:underline">and ${s.more} more</a></td></tr>`
      : ""
  }</table>
</td></tr>`;

  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#ffffff">
<div style="display:none;max-height:0;overflow:hidden">${esc([plan.line, orders].filter(Boolean).join(" "))}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="background-color:#ffffff"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;font-family:${FONT};text-align:left">
<tr><td style="padding:24px 24px 18px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="font-size:15px;font-weight:600;color:${INK}">Buzz Studio</td>
<td align="right" style="font-size:15px;color:${SOFT}">${esc(plan.day)}</td>
</tr></table>
</td></tr>
<tr><td bgcolor="${INK}" style="background-color:${INK}">
${withPicture ? `<img src="cid:${HERO_CID}" alt="" width="560" style="display:block;width:100%;height:auto;border:0">` : ""}
<div style="padding:24px 24px 28px">
<div style="font-size:15px;line-height:1.4;font-weight:600;color:#d4af37">${esc(plan.label)}</div>
<div style="font-size:34px;line-height:1.12;font-weight:500;letter-spacing:-0.02em;color:#ededed;padding-top:4px">${esc(plan.title)}</div>
${plan.line ? `<div style="font-size:16px;line-height:1.5;color:#bdbbb6;padding-top:10px">${esc(plan.line)}</div>` : ""}
</div>
</td></tr>
${
  orders
    ? `<tr><td style="padding:20px 24px;border-bottom:1px solid ${LINE}"><a href="${esc(adminUrl)}" style="font-size:17px;font-weight:600;color:${INK};text-decoration:underline">${orders}</a></td></tr>`
    : ""
}
${plan.sections.map(sectionHtml).join("")}
${
  plan.coming.length
    ? `<tr><td style="padding:36px 24px 0">
<div style="font-size:22px;line-height:1.25;font-weight:500;letter-spacing:-0.01em;color:${INK};padding-bottom:12px">Coming up</div>
<table role="presentation" cellpadding="0" cellspacing="0" border="0">${plan.coming
        .map(
          (c) =>
            `<tr><td style="padding:5px 20px 5px 0;font-size:16px;color:${SOFT};white-space:nowrap">${esc(c.when)}</td><td style="padding:5px 0;font-size:16px;color:${INK}">${esc(c.title)}</td></tr>`
        )
        .join("")}</table>
</td></tr>`
    : ""
}
<tr><td style="padding:40px 24px 0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="${INK}" style="background-color:${INK};border-radius:4px"><a href="${esc(projectsUrl)}" style="display:block;color:#ededed;text-align:center;text-decoration:none;font-size:17px;font-weight:600;line-height:1.2;padding:18px 20px">Open my projects</a></td></tr></table>
</td></tr>
<tr><td style="padding:20px 24px 44px;font-size:13px;line-height:1.5;color:${SOFT}">You can switch off this morning email on your projects page.</td></tr>
</table>
</td></tr></table>
</body></html>`;

  const message = [
    plan.day,
    "",
    `${plan.label}: ${plan.title}`,
    ...(plan.line ? [plan.line] : []),
    "",
    ...(orders ? [`${orders}: ${adminUrl}`, ""] : []),
    ...plan.sections.flatMap((s) => [
      s.name,
      ...s.rows.map((r) => `• ${r.title}${r.line ? `: ${r.line}` : ""}`),
      ...(s.more ? [`• and ${s.more} more`] : []),
      "",
    ]),
    ...(plan.coming.length
      ? ["Coming up", ...plan.coming.map((c) => `• ${c.when}: ${c.title}`), ""]
      : []),
    `Open my projects: ${projectsUrl}`,
    "You can switch off this morning email on that page.",
  ].join("\n");

  return { subject, message, html };
}
