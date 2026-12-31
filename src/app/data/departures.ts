import { todayISO } from "../lib/inquiry";

/**
 * Confirmed future departures, keyed by package slug, as YYYY-MM-DD.
 * Add a date only once the business has confirmed it. Past dates are hidden automatically.
 */
export const confirmedDepartures: Record<string, string[]> = {};

/** The 2026 Char Dham season as previously published, kept for reference. All have passed. */
export const charDhamSeason2026 = [
  "2026-05-01", "2026-05-06", "2026-05-11", "2026-05-16", "2026-05-21", "2026-05-26", "2026-05-31",
  "2026-06-05", "2026-06-10", "2026-06-15", "2026-06-20", "2026-06-25", "2026-06-30",
];

export const upcomingDepartures = (slug: string, today = todayISO()) =>
  (confirmedDepartures[slug] ?? []).filter((date) => date >= today).sort();

const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** True when a listing label such as "May-June 2026" names a season that is over. */
export function seasonHasPassed(label: string, today = todayISO()) {
  const year = label.match(/20\d\d/)?.[0];
  if (!year) return false;
  const named = label.toLowerCase().match(new RegExp(months.join("|"), "g"));
  const lastMonth = named ? months.indexOf(named[named.length - 1]) + 1 : 12;
  return `${year}-${String(lastMonth).padStart(2, "0")}-31` < today;
}

export const departureLabel = (label: string) => (seasonHasPassed(label) ? "New dates on enquiry" : label);
