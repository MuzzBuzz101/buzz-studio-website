"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, ExternalLink, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CLIENT_TYPES,
  LEAD_STATUS,
  monthsOf,
  PAID_BY,
  profitOf,
  type GearRow,
  type LeadRow,
  type SheetBook,
  type SheetChange,
  type SheetName,
  type WorkRow,
  workNumbers,
} from "@/lib/sheet-types";
import { cn } from "@/lib/utils";
import { useAdminToast } from "./admin-toast";

const FIELD =
  "w-full rounded-lg border border-white/15 bg-white/[0.03] px-3.5 text-base text-white placeholder:text-obsidian-400 focus:outline-none focus:ring-1 focus:ring-accent/50 sm:text-sm";
const LABEL = "mb-2 block text-sm text-obsidian-300";
const TABS: { id: SheetName; label: string }[] = [
  { id: "work", label: "Money" },
  { id: "gear", label: "Investments" },
  { id: "leads", label: "Possible clients" },
];

type Row = WorkRow | GearRow | LeadRow;
type Field = {
  key: string;
  label: string;
  kind?: "number" | "date" | "long" | "choice";
  options?: readonly string[];
  wide?: boolean;
};

const FIELDS: Record<SheetName, Field[]> = {
  work: [
    { key: "client", label: "Client" },
    { key: "date", label: "Date", kind: "date" },
    { key: "price", label: "Price", kind: "number" },
    { key: "costs", label: "Costs", kind: "number" },
    { key: "hours", label: "Hours", kind: "number" },
    { key: "type", label: "Client type", kind: "choice", options: CLIENT_TYPES },
  ],
  gear: [
    { key: "item", label: "What it is" },
    { key: "price", label: "Price", kind: "number" },
    { key: "bought", label: "When you bought it" },
    { key: "paidBy", label: "Paid by", kind: "choice", options: PAID_BY },
    { key: "notes", label: "Notes", kind: "long", wide: true },
  ],
  leads: [
    { key: "name", label: "Name" },
    { key: "status", label: "Where it stands", kind: "choice", options: LEAD_STATUS },
    { key: "instagram", label: "Instagram name" },
    { key: "contact", label: "Contact" },
    { key: "place", label: "Where they are", kind: "long", wide: true },
    { key: "videos", label: "Their videos", kind: "long" },
    { key: "idea", label: "Reel idea", kind: "long" },
    { key: "message", label: "Your message", kind: "long", wide: true },
  ],
};

const number = (n: number | null) =>
  n === null ? "–" : new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 }).format(n);
const percent = (n: number | null) => (n === null ? "–" : `${Math.round(n * 100)}%`);

function localDay() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

function showDay(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

function showMonth(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}-01`));
}

/** "40,000" and "40 000" are both fine to type. */
function toNumber(value: string): number | null {
  const plain = value.replace(/[\s,]/g, "");
  if (!plain) return null;
  return /^\d+(\.\d+)?$/.test(plain) ? Number(plain) : NaN;
}

function RowForm({
  sheet,
  row,
  busy,
  onSave,
  onDelete,
  onClose,
}: {
  sheet: SheetName;
  row: Row | null;
  busy: boolean;
  onSave: (values: Record<string, unknown>) => Promise<boolean>;
  onDelete?: () => Promise<boolean>;
  onClose: () => void;
}) {
  const formId = useId();
  const [error, setError] = useState<string | null>(null);
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      FIELDS[sheet].map((f) => {
        const old = (row as Record<string, unknown> | null)?.[f.key];
        const empty = f.kind === "date" ? localDay() : (f.options?.[0] ?? "");
        return [f.key, row ? String(old ?? "") : empty];
      })
    )
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const out: Record<string, unknown> = row ? { id: row.id } : {};
    for (const f of FIELDS[sheet]) {
      const value = values[f.key] ?? "";
      if (f.kind === "number") {
        const n = toNumber(value);
        if (Number.isNaN(n)) {
          setError(`${f.label}: write numbers only.`);
          return;
        }
        out[f.key] = n;
      } else out[f.key] = value;
    }
    setError(null);
    if (await onSave(out)) onClose();
  }

  return (
    <form onSubmit={submit} className="grid gap-5 py-6 sm:grid-cols-2">
      {FIELDS[sheet].map((f) => {
        const id = `${formId}-${f.key}`;
        const shared = {
          id,
          value: values[f.key] ?? "",
          disabled: busy,
          onChange: (
            e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
          ) => setValues((v) => ({ ...v, [f.key]: e.target.value })),
        };
        return (
          <div key={f.key} className={f.wide ? "sm:col-span-2" : undefined}>
            <label htmlFor={id} className={LABEL}>
              {f.label}
            </label>
            {f.kind === "long" ? (
              <textarea
                {...shared}
                rows={f.key === "message" ? 8 : 3}
                className={cn(FIELD, "resize-y py-3 leading-relaxed")}
              />
            ) : f.kind === "choice" ? (
              <select {...shared} className={cn(FIELD, "h-11 [color-scheme:dark]")}>
                {f.options?.map((o) => (
                  <option key={o} value={o} className="bg-obsidian-900">
                    {o}
                  </option>
                ))}
              </select>
            ) : (
              <input
                {...shared}
                type={f.kind === "date" ? "date" : "text"}
                inputMode={f.kind === "number" ? "decimal" : undefined}
                autoCapitalize={f.key === "instagram" ? "none" : undefined}
                className={cn(FIELD, "h-11 [color-scheme:dark]")}
              />
            )}
          </div>
        );
      })}
      {error ? (
        <p role="alert" className="text-sm text-red-300 sm:col-span-2">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <Button type="submit" size="sm" disabled={busy}>
          Save
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={onClose} disabled={busy}>
          Cancel
        </Button>
        {onDelete ? (
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              if (confirm("Delete this row? This cannot be undone.") && (await onDelete())) onClose();
            }}
            className="ml-auto min-h-11 px-2 text-sm text-red-300 hover:text-red-200 disabled:opacity-60"
          >
            Delete
          </button>
        ) : null}
      </div>
    </form>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dd className="font-display text-3xl tabular-nums text-white md:text-4xl">{value}</dd>
      <dt className="mt-1 text-sm text-obsidian-300">{label}</dt>
    </div>
  );
}

function MessageCount({
  month,
  value,
  busy,
  onSave,
}: {
  month: string;
  value: number | undefined;
  busy: boolean;
  onSave: (n: number | null) => Promise<boolean>;
}) {
  const saved = value === undefined ? "" : String(value);
  const [draft, setDraft] = useState(saved);
  useEffect(() => setDraft(saved), [saved]);

  async function commit() {
    if (draft.trim() === saved) return;
    const n = toNumber(draft);
    if (Number.isNaN(n) || !(await onSave(n))) setDraft(saved);
  }

  return (
    <input
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => void commit()}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      disabled={busy}
      inputMode="numeric"
      placeholder="0"
      aria-label={`New messages in ${showMonth(month)}`}
      className={cn(FIELD, "h-11 w-20 text-right tabular-nums")}
    />
  );
}

export function AdminSheetsPanel() {
  const router = useRouter();
  const { toast } = useAdminToast();
  const [book, setBook] = useState<SheetBook | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [tab, setTab] = useState<SheetName>("work");
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setFailed(null);
    try {
      const res = await fetch("/api/admin/sheets");
      if (res.status === 401) return router.replace("/admin/login");
      const data = (await res.json()) as SheetBook & { error?: string };
      if (!res.ok) throw new Error(data.error);
      setBook(data);
    } catch (err) {
      setFailed((err instanceof Error && err.message) || "Your sheets could not be opened.");
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  async function change(body: SheetChange, done?: string): Promise<boolean> {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/sheets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.status === 401) {
        router.replace("/admin/login");
        return false;
      }
      const data = (await res.json()) as SheetBook & { error?: string };
      if (!res.ok) throw new Error(data.error);
      setBook(data);
      if (done) toast(done);
      return true;
    } catch (err) {
      toast((err instanceof Error && err.message) || "Could not save.", "error");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast("Message copied");
    } catch {
      toast("Could not copy", "error");
    }
  }

  if (!book) {
    return failed ? (
      <div className="py-16">
        <p className="text-obsidian-200">{failed}</p>
        <Button type="button" size="sm" variant="outline" className="mt-5" onClick={() => void load()}>
          Try again
        </Button>
      </div>
    ) : (
      <div className="flex items-center gap-3 py-16 text-obsidian-300" role="status">
        <Loader2 className="h-5 w-5 animate-spin text-accent" />
        Opening your sheets…
      </div>
    );
  }

  const formFor = (row: Row | null) => (
    <RowForm
      key={row?.id ?? `new-${tab}`}
      sheet={tab}
      row={row}
      busy={busy}
      onSave={(save) => change({ sheet: tab, save }, "Saved")}
      onDelete={row ? () => change({ sheet: tab, remove: row.id }, "Deleted") : undefined}
      onClose={() => (row ? setOpenId(null) : setAdding(false))}
    />
  );

  const head = (title: string, addLabel: string) => (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
        <h3 className="font-display text-2xl text-white">{title}</h3>
        {!adding ? (
          <Button type="button" size="sm" onClick={() => setAdding(true)}>
            <Plus className="h-3.5 w-3.5" />
            {addLabel}
          </Button>
        ) : null}
      </div>
      {adding ? <div className="border-t border-white/10">{formFor(null)}</div> : null}
    </div>
  );

  const line = (row: Row, main: string, sub: string, value: string, valueSub: string) => (
    <li key={row.id} className="border-t border-white/10">
      <button
        type="button"
        aria-expanded={openId === row.id}
        onClick={() => setOpenId(openId === row.id ? null : row.id)}
        className="flex min-h-16 w-full items-center justify-between gap-5 py-4 text-left transition-colors hover:bg-white/[0.02]"
      >
        <span className="min-w-0">
          <span className="block break-words text-white">{main}</span>
          <span className="mt-1 block break-words text-sm text-obsidian-300">{sub}</span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block tabular-nums text-white">{value}</span>
          <span className="mt-1 block text-sm tabular-nums text-obsidian-300">{valueSub}</span>
        </span>
      </button>
      {openId === row.id ? formFor(row) : null}
    </li>
  );

  const allMessages = Object.values(book.messages).reduce((a, b) => a + b, 0);
  const all = workNumbers(book.work, allMessages);
  const thisMonth = localDay().slice(0, 7);
  const invested = (who: string) =>
    book.gear.filter((g) => g.paidBy === who).reduce((a, g) => a + (g.price ?? 0), 0);

  return (
    <div className="space-y-14">
      <div role="group" aria-label="Which sheet to show" className="flex gap-6 border-b border-white/10 sm:gap-8">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tab === t.id}
            onClick={() => {
              setTab(t.id);
              setOpenId(null);
              setAdding(false);
            }}
            className={cn(
              "-mb-px min-h-11 border-b-2 pb-3 text-sm transition-colors sm:text-base",
              tab === t.id
                ? "border-accent text-white"
                : "border-transparent text-obsidian-300 hover:text-white"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "work" ? (
        <>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-9 md:grid-cols-3">
            <Figure label="Average project price" value={number(all.averagePrice)} />
            <Figure label="Average profit per project" value={number(all.averageProfit)} />
            <Figure label="Profit per hour" value={number(all.profitPerHour)} />
            <Figure label="Messages that became clients" value={percent(all.messagesToClients)} />
            <Figure label="Work from returning clients" value={percent(all.returning)} />
            <Figure
              label="Monthly clients this month"
              value={String(workNumbers(book.work.filter((r) => r.date.startsWith(thisMonth)), 0).monthly)}
            />
          </dl>
          <section>
            {head("Projects", "Add project")}
            {book.work.length ? (
              <ul className="border-b border-white/10">
                {[...book.work]
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map((r) =>
                    line(
                      r,
                      r.client,
                      `${showDay(r.date)}, ${r.type.toLowerCase()}${r.hours ? `, ${r.hours} hours` : ""}`,
                      number(r.price),
                      `profit ${number(profitOf(r))}`
                    )
                  )}
              </ul>
            ) : (
              <p className="text-obsidian-300">No projects yet. Add the first one you were paid for.</p>
            )}
          </section>
          <section>
            <h3 className="font-display text-2xl text-white">Month by month</h3>
            <p className="mt-2 text-sm text-obsidian-300">
              Type how many new people messaged you. The rest works itself out.
            </p>
            <ul className="mt-5 border-b border-white/10">
              {monthsOf(book, thisMonth).map((m) => {
                const n = workNumbers(book.work.filter((r) => r.date.startsWith(m)), book.messages[m] ?? 0);
                return (
                  <li key={m} className="border-t border-white/10 py-5">
                    <div className="flex items-center justify-between gap-5">
                      <p className="text-white">{showMonth(m)}</p>
                      <div className="flex items-center gap-3 text-sm text-obsidian-300">
                        New messages
                        <MessageCount
                          month={m}
                          value={book.messages[m]}
                          busy={busy}
                          onSave={(messages) => change({ month: m, messages }, "Saved")}
                        />
                      </div>
                    </div>
                    <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
                      {[
                        ["Projects", String(n.projects)],
                        ["Earned", number(n.earned)],
                        ["Profit", number(n.profit)],
                        ["Average price", number(n.averagePrice)],
                        ["Profit per hour", number(n.profitPerHour)],
                        ["Messages to clients", percent(n.messagesToClients)],
                        ["New clients", String(n.newClients)],
                        ["Monthly clients", String(n.monthly)],
                      ].map(([label, value]) => (
                        <div key={label} className="flex justify-between gap-3 sm:block">
                          <dt className="text-obsidian-300">{label}</dt>
                          <dd className="tabular-nums text-white">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      ) : tab === "gear" ? (
        <>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-9 md:grid-cols-3">
            <Figure label="My own investment" value={number(invested("Me"))} />
            <Figure label="My friend's investment" value={number(invested("My friend"))} />
            <Figure label="Business investment" value={number(invested("Business"))} />
            <Figure
              label="Total invested"
              value={number(invested("Me") + invested("My friend") + invested("Business"))}
            />
            <Figure label="Gear I already owned" value={number(invested("Already owned"))} />
          </dl>
          <section>
            {head("Everything bought", "Add item")}
            {book.gear.length ? (
              <ul className="border-b border-white/10">
                {book.gear.map((g) =>
                  line(g, g.item, [showDay(g.bought), g.notes].filter(Boolean).join(". "), number(g.price), g.paidBy)
                )}
              </ul>
            ) : (
              <p className="text-obsidian-300">Nothing here yet.</p>
            )}
          </section>
        </>
      ) : (
        <section>
          {head("Possible clients", "Add client")}
          <p className="-mt-2 mb-6 max-w-2xl text-sm leading-relaxed text-obsidian-300">
            Before you send, watch two or three of their latest reels and change one line so it sounds
            like you. Two or three messages a day is enough.
          </p>
          {book.leads.length ? (
            <ul className="border-b border-white/10">
              {book.leads.map((l) => (
                <li key={l.id} className="border-t border-white/10">
                  <details className="group">
                    <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-5 py-4 [&::-webkit-details-marker]:hidden">
                      <span className="min-w-0">
                        <span className="block break-words text-white">{l.name}</span>
                        <span className="mt-1 block break-words text-sm text-obsidian-300">{l.place}</span>
                      </span>
                      <span
                        className={cn(
                          "shrink-0 text-sm",
                          l.status === "Not sent" ? "text-obsidian-300" : "text-accent-soft"
                        )}
                      >
                        {l.status}
                      </span>
                    </summary>
                    {openId === l.id ? (
                      formFor(l)
                    ) : (
                      <div className="grid gap-8 pb-8 pt-2 md:grid-cols-2">
                        <dl className="space-y-5 text-sm leading-relaxed">
                          {[
                            ["Their videos", l.videos],
                            ["Reel idea", l.idea],
                            ["Contact", l.contact],
                          ].map(([label, value]) =>
                            value ? (
                              <div key={label}>
                                <dt className="text-obsidian-300">{label}</dt>
                                <dd className="mt-1 break-words text-white">{value}</dd>
                              </div>
                            ) : null
                          )}
                        </dl>
                        <div>
                          <p className="whitespace-pre-line break-words text-sm leading-relaxed text-obsidian-100">
                            {l.message}
                          </p>
                          <div className="mt-5 flex flex-wrap gap-2">
                            {l.message ? (
                              <Button type="button" size="sm" onClick={() => void copy(l.message)}>
                                <Copy className="h-3.5 w-3.5" />
                                Copy message
                              </Button>
                            ) : null}
                            {l.instagram ? (
                              <Button size="sm" variant="outline" asChild>
                                <a
                                  href={`https://www.instagram.com/${l.instagram}/`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" />
                                  Instagram
                                </a>
                              </Button>
                            ) : null}
                            <Button type="button" size="sm" variant="outline" onClick={() => setOpenId(l.id)}>
                              Edit
                            </Button>
                          </div>
                          <label className="mt-5 flex items-center gap-3 text-sm text-obsidian-300">
                            Where it stands
                            <select
                              value={l.status}
                              disabled={busy}
                              onChange={(e) =>
                                void change(
                                  { sheet: "leads", save: { id: l.id, status: e.target.value } },
                                  "Saved"
                                )
                              }
                              className={cn(FIELD, "h-11 w-auto [color-scheme:dark]")}
                            >
                              {LEAD_STATUS.map((s) => (
                                <option key={s} className="bg-obsidian-900">
                                  {s}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>
                      </div>
                    )}
                  </details>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-obsidian-300">No one on the list yet.</p>
          )}
        </section>
      )}
    </div>
  );
}
