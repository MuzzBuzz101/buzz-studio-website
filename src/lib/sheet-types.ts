/** The studio's private sheets. The rows live in private storage, never in this code. */
export const CLIENT_TYPES = ["New", "Came back", "Monthly", "Not set"] as const;
export const PAID_BY = ["Me", "My friend", "Business", "Already owned"] as const;
export const LEAD_STATUS = ["Not sent", "Sent", "Answered", "Client", "Not now"] as const;

export type WorkRow = {
  id: string;
  date: string;
  client: string;
  type: string;
  price: number | null;
  costs: number | null;
  hours: number | null;
};

export type GearRow = {
  id: string;
  item: string;
  price: number | null;
  bought: string;
  paidBy: string;
  notes: string;
};

export type LeadRow = {
  id: string;
  name: string;
  place: string;
  instagram: string;
  contact: string;
  videos: string;
  idea: string;
  message: string;
  status: string;
};

export type SheetRows = { work: WorkRow; gear: GearRow; leads: LeadRow };
export type SheetName = keyof SheetRows;

export type SheetBook = {
  work: WorkRow[];
  gear: GearRow[];
  leads: LeadRow[];
  /** New messages per month, by "2026-12". */
  messages: Record<string, number>;
};

export type SheetChange =
  | { sheet: SheetName; save: Record<string, unknown> }
  | { sheet: SheetName; remove: string }
  | { month: string; messages: number | null };

const sum = (list: (number | null)[]) => list.reduce<number>((a, b) => a + (b ?? 0), 0);

export function profitOf(row: WorkRow): number | null {
  return row.price === null ? null : row.price - (row.costs ?? 0);
}

/** The same sums as the original sheet. null means "nothing to work out yet". */
export function workNumbers(rows: WorkRow[], messages: number) {
  const priced = rows.filter((r) => r.price !== null);
  const paid = priced.filter((r) => (r.price ?? 0) > 0);
  const timed = priced.filter((r) => (r.hours ?? 0) > 0);
  const hours = sum(timed.map((r) => r.hours));
  const earned = sum(priced.map((r) => r.price));
  const profit = sum(priced.map(profitOf));
  const fresh = paid.filter((r) => r.type === "New").length;
  return {
    projects: paid.length,
    earned,
    profit,
    averagePrice: priced.length ? earned / priced.length : null,
    averageProfit: priced.length ? profit / priced.length : null,
    profitPerHour: hours ? sum(timed.map(profitOf)) / hours : null,
    newClients: fresh,
    messagesToClients: messages > 0 ? fresh / messages : null,
    returning: priced.length
      ? paid.filter((r) => r.type === "Came back" || r.type === "Monthly").length / priced.length
      : null,
    monthly: rows.filter((r) => r.type === "Monthly").length,
  };
}

export function monthsOf(book: SheetBook, thisMonth: string): string[] {
  const all = new Set([
    thisMonth,
    ...book.work.map((r) => r.date.slice(0, 7)).filter(Boolean),
    ...Object.keys(book.messages),
  ]);
  return Array.from(all).sort().reverse();
}
