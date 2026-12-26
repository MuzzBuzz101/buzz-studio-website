import { getBlobAccess, hasBlobToken, readJson, updateJson } from "@/lib/json-files";
import {
  CLIENT_TYPES,
  LEAD_STATUS,
  PAID_BY,
  type SheetBook,
  type SheetName,
} from "@/lib/sheet-types";

const BOOK = "admin/sheets.json";
const MAX_ROWS = 1000;
const ID = /^[a-z0-9][a-z0-9-]{0,79}$/;

/** A mistake in what was sent, safe to show to the person who sent it. */
export class SheetInputError extends Error {}

function text(value: unknown, max: number): string {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") throw new SheetInputError("That must be text.");
  return value.replace(/\r\n/g, "\n").trim().slice(0, max);
}

function amount(value: unknown): number | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 1e10) {
    throw new SheetInputError("Write numbers only, without letters.");
  }
  return Math.round(value * 100) / 100;
}

function pick(value: unknown, options: readonly string[]): string {
  if (value === undefined || value === "") return options[0]!;
  if (typeof value !== "string" || !options.includes(value)) {
    throw new SheetInputError("Pick one of the choices.");
  }
  return value;
}

function needed(value: string, message: string): string {
  if (!value) throw new SheetInputError(message);
  return value;
}

function clean(sheet: SheetName, id: string, row: Record<string, unknown>) {
  if (sheet === "work") {
    const date = text(row.date, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
      throw new SheetInputError("Pick the date.");
    }
    return {
      id,
      date,
      client: needed(text(row.client, 120), "Write the client's name."),
      type: pick(row.type, CLIENT_TYPES),
      price: amount(row.price),
      costs: amount(row.costs),
      hours: amount(row.hours),
    };
  }
  if (sheet === "gear") {
    return {
      id,
      item: needed(text(row.item, 160), "Write what it is."),
      price: amount(row.price),
      bought: text(row.bought, 40),
      paidBy: pick(row.paidBy, PAID_BY),
      notes: text(row.notes, 600),
    };
  }
  const instagram = text(row.instagram, 60).replace(/^@/, "");
  if (instagram && !/^[A-Za-z0-9._]+$/.test(instagram)) {
    throw new SheetInputError("Write only the Instagram name, without the link.");
  }
  return {
    id,
    name: needed(text(row.name, 160), "Write the client's name."),
    place: text(row.place, 400),
    instagram,
    contact: text(row.contact, 300),
    videos: text(row.videos, 1500),
    idea: text(row.idea, 1500),
    message: text(row.message, 4000),
    status: pick(row.status, LEAD_STATUS),
  };
}

function asBook(data: unknown): SheetBook {
  if (data === null) return { work: [], gear: [], leads: [], messages: {} };
  const book = data as Partial<SheetBook>;
  if (!Array.isArray(book.work) || !Array.isArray(book.gear) || !Array.isArray(book.leads)) {
    throw new Error("The sheets could not be read. Nothing was changed.");
  }
  return { work: book.work, gear: book.gear, leads: book.leads, messages: book.messages ?? {} };
}

export function applySheetChange(book: SheetBook, change: Record<string, unknown>): SheetBook {
  if ("month" in change) {
    const month = change.month;
    if (typeof month !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      throw new SheetInputError("That month is not valid.");
    }
    const count = amount(change.messages);
    const messages = { ...book.messages };
    if (count === null) delete messages[month];
    else messages[month] = Math.round(count);
    return { ...book, messages };
  }

  const sheet = change.sheet;
  if (sheet !== "work" && sheet !== "gear" && sheet !== "leads") {
    throw new SheetInputError("That sheet does not exist.");
  }
  const rows = book[sheet] as { id: string }[];
  if (typeof change.remove === "string") {
    return { ...book, [sheet]: rows.filter((r) => r.id !== change.remove) };
  }
  const save = change.save;
  if (!save || typeof save !== "object" || Array.isArray(save)) {
    throw new SheetInputError("Nothing to save.");
  }
  const input = save as Record<string, unknown>;
  if (input.id !== undefined && !(typeof input.id === "string" && ID.test(input.id))) {
    throw new SheetInputError("That row is not valid.");
  }
  const id = (input.id as string | undefined) ?? crypto.randomUUID();
  const at = rows.findIndex((r) => r.id === id);
  if (at < 0 && rows.length >= MAX_ROWS) throw new SheetInputError("This sheet is full.");
  const row = clean(sheet, id, at < 0 ? input : { ...rows[at], ...input });
  const next = at < 0 ? [...rows, row] : rows.map((r, i) => (i === at ? row : r));
  return { ...book, [sheet]: next };
}

/** Money and phone numbers: never keep them in storage that anyone could open. */
function mustBePrivate() {
  if (hasBlobToken() && getBlobAccess() !== "private") {
    throw new SheetInputError("The storage is not private, so the sheets are switched off.");
  }
}

export async function getSheets(): Promise<SheetBook> {
  mustBePrivate();
  return asBook(await readJson(BOOK));
}

export async function changeSheets(changes: Record<string, unknown>[]): Promise<SheetBook> {
  mustBePrivate();
  return updateJson(BOOK, (current) => changes.reduce(applySheetChange, asBook(current)));
}

/** First filling only: refuses if there is already anything in the sheets. */
export async function fillEmptySheets(changes: Record<string, unknown>[]): Promise<SheetBook> {
  mustBePrivate();
  return updateJson(BOOK, (current) => {
    const book = asBook(current);
    if (book.work.length || book.gear.length || book.leads.length || Object.keys(book.messages).length) {
      throw new SheetInputError("The sheets already have something in them.");
    }
    return changes.reduce(applySheetChange, book);
  });
}
