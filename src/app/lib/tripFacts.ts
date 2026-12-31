import { authoredSlugs, packageDetailsBySlug } from "../data/packageDetails";
import { packageTitleToSlug } from "../data/packageRouting";
import { pickupCity, type Trip } from "./catalog";

const ASK = "Confirmed on enquiry";

/**
 * Some hand-written text quotes older prices than packages.ts. Comparison and PDF leave
 * those sentences out so that only the listed price is stated.
 */
export const quotesPrice = (text: string) => /(?:Rs\.?|INR|₹)\s*\d/i.test(text);

/** What can honestly be said about a trip. Placeholder detail content is never used. */
export function tripFacts(trip: Trip) {
  const slug = packageTitleToSlug(trip.title);
  const details = authoredSlugs.has(slug) ? packageDetailsBySlug[slug] : undefined;
  const listed: string[] = trip.inclusions ?? [];
  const about = (pattern: RegExp, listing: string) => {
    const lines = details?.includes.filter((line) => pattern.test(line)) ?? [];
    if (lines.length) return lines;
    return listed.some((item) => pattern.test(item)) ? [`${listing} listed; details on enquiry`] : [ASK];
  };

  return {
    details,
    pickup: pickupCity(trip) ?? details?.pickup ?? ASK,
    transport: about(/transport|transfer|cab|tempo|helicopter|flight|flying/i, "Transport"),
    meals: about(/meal|breakfast|dinner|lunch/i, "Meals"),
    stay: about(/hotel|accommodation|stay|night/i, "Stay"),
    inclusions: details?.includes ?? (listed.length ? listed : [ASK]),
    exclusions: details?.excludes ?? [ASK],
    highlights: details?.highlights.filter((line) => !quotesPrice(line)) ?? [ASK],
  };
}
