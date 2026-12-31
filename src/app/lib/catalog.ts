import { allPackages, internationalPackages } from "../data/packages";

export type Trip = (typeof allPackages)[number];

/** Group-size price tiers stop here; larger groups use the last tier. */
export const MAX_TIER = 8;

export function rupees(value?: string): number | null {
  const digits = value?.replace(/\D/g, "");
  return digits ? Number(digits) : null;
}

export const formatINR = (amount: number) => "₹" + amount.toLocaleString("en-IN");

export function perPerson(trip: Trip, travellers: number): number | null {
  const tier = Math.max(1, Math.min(Math.floor(travellers) || 1, MAX_TIER));
  return rupees(trip.pricePerPerson?.[tier] ?? trip.price);
}

/** The lowest listed per-person price across all group sizes. */
export function startingPrice(trip: Trip): number | null {
  const tiers = Object.values(trip.pricePerPerson ?? {})
    .map(rupees)
    .filter((value): value is number => value !== null);
  return tiers.length ? Math.min(...tiers) : rupees(trip.price);
}

export const priceVaries = (trip: Trip) => startingPrice(trip) !== perPerson(trip, 1);

/** Listed from the brochure: only a starting price, minimum duration and season are known. */
export const isBrochureOnly = (trip: Trip) => "brochureOnly" in trip;

/** The "CharDham Yatra" entry is a doorway to the route list, not one bookable trip. */
export const isRouteHub = (trip: Trip) => trip.id === 1;

export function tripDays(trip: Trip): number | null {
  const match = trip.duration.match(/(\d+)\s*Days?/i);
  return match ? Number(match[1]) : null;
}

export const isInternational = (trip: Trip) => internationalPackages.some((item) => item.id === trip.id);

export function pickupCity(trip: Trip): string | null {
  const road = trip.title.match(/(Haridwar|Delhi) to (?:Haridwar|Delhi)/);
  if (road) return road[1];
  return /helicopter/i.test(trip.title) ? "Dehradun" : null;
}

export type Region = "all" | "domestic" | "international";

export const sortOptions = [
  ["recommended", "Recommended"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
  ["days-asc", "Duration: shortest"],
  ["days-desc", "Duration: longest"],
] as const;
export type Sort = (typeof sortOptions)[number][0];

export type Filters = {
  q: string;
  region: Region;
  days: number;
  budget: number;
  category: string;
  pickup: string;
  sort: Sort;
};

export function readFilters(params: URLSearchParams): Filters {
  const raw = params.get("search") ?? "";
  const searchedInternational = raw.trim().toLowerCase() === "international";
  const q = searchedInternational ? "" : raw;
  const positive = (key: string) => Math.max(0, Number(params.get(key)) || 0);
  const days = positive("days");
  const budget = positive("budget");
  const category = params.get("category") ?? "";
  const pickup = params.get("pickup") ?? "";
  const type = params.get("type");
  // Without an explicit choice, any search or filter looks across every trip.
  const region: Region =
    type === "domestic" || type === "international" || type === "all"
      ? type
      : searchedInternational
        ? "international"
        : q || days || budget || category || pickup
          ? "all"
          : "domestic";
  const sort = sortOptions.find(([value]) => value === params.get("sort"))?.[0] ?? "recommended";
  return { q, region, days, budget, category, pickup, sort };
}

export function filterTrips(filters: Filters): Trip[] {
  const q = filters.q.trim().toLowerCase();
  const found = allPackages.filter((trip) => {
    const price = startingPrice(trip);
    const days = tripDays(trip);
    return (
      (filters.region === "all" || isInternational(trip) === (filters.region === "international")) &&
      (!q || [trip.title, trip.location, trip.category].some((value) => value.toLowerCase().includes(q))) &&
      (!filters.days || (days !== null && days <= filters.days)) &&
      (!filters.budget || (price !== null && price <= filters.budget)) &&
      (!filters.category || trip.category === filters.category) &&
      (!filters.pickup || pickupCity(trip) === filters.pickup)
    );
  });
  if (filters.sort === "recommended") return found;
  const [field, direction] = filters.sort.split("-");
  const value = (trip: Trip) => (field === "days" ? tripDays(trip) : isRouteHub(trip) ? null : startingPrice(trip));
  // Trips without a comparable value always go last.
  return [...found].sort((a, b) => {
    const x = value(a);
    const y = value(b);
    if (x === null || y === null) return Number(x === null) - Number(y === null);
    return direction === "asc" ? x - y : y - x;
  });
}
