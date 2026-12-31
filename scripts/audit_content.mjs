/**
 * Reports data problems in the package listings. Reads only; changes nothing.
 * Run: node scripts/audit_content.mjs
 */
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", optimizeDeps: { noDiscovery: true }, logLevel: "error" });
try {
  const { allPackages } = await server.ssrLoadModule("/src/app/data/packages.ts");
  const { packageDetailsBySlug, authoredSlugs } = await server.ssrLoadModule("/src/app/data/packageDetails.ts");
  const { packageTitleToSlug } = await server.ssrLoadModule("/src/app/data/packageRouting.ts");
  const { seasonHasPassed } = await server.ssrLoadModule("/src/app/data/departures.ts");

  const amount = (text) => Number(String(text).replace(/[^0-9]/g, "")) || 0;
  const report = (title, rows) => console.log(`\n## ${title} (${rows.length})\n${rows.map((row) => `- ${row}`).join("\n")}`);
  const repeated = (values) => [...new Set(values.filter((value, i) => values.indexOf(value) !== i))];
  const trips = allPackages.map((pkg) => ({ ...pkg, slug: packageTitleToSlug(pkg.title) }));
  const slugs = trips.map((trip) => trip.slug);

  console.log(`Listings: ${trips.length}; detail pages: ${Object.keys(packageDetailsBySlug).length}`);
  report("Duplicate ids", repeated(trips.map((t) => t.id)));
  report("Duplicate titles", repeated(trips.map((t) => t.title)));
  report("Listings sharing one address", repeated(slugs));
  report("Detail content with no listing", Object.keys(packageDetailsBySlug).filter((slug) => !slugs.includes(slug)));
  report("Only a generated sample itinerary", trips.filter((t) => !t.brochureOnly && !authoredSlugs.has(t.slug)).map((t) => t.title));
  report("Brochure listing with a starting price only (no itinerary yet)", trips.filter((t) => t.brochureOnly && !authoredSlugs.has(t.slug)).map((t) => t.title));
  report("Missing image, price, duration or description", trips.filter((t) => !t.image || !amount(t.price) || !t.duration || !t.description).map((t) => t.title));
  report("Season in the title or departure label has passed", trips.filter((t) => seasonHasPassed(t.title) || seasonHasPassed(t.departure ?? "")).map((t) => `${t.title} - "${t.departure}"`));

  report("Nights and days do not differ by one", trips.flatMap((t) => {
    const match = /(\d+)\s*Nights?\D+(\d+)\s*Days?/i.exec(t.duration);
    return match && Number(match[2]) - Number(match[1]) !== 1 ? [`${t.title}: ${t.duration}`] : [];
  }));
  report("Itinerary length differs from the listed days", trips.flatMap((t) => {
    const days = Number(/(\d+)\s*Days?/i.exec(t.duration)?.[1]);
    const detail = authoredSlugs.has(t.slug) && packageDetailsBySlug[t.slug];
    return detail && days && detail.itinerary.length !== days ? [`${t.title}: listed ${days} days, itinerary has ${detail.itinerary.length}`] : [];
  }));
  report("Price for one person differs from the headline price", trips.flatMap((t) => {
    const solo = amount(t.pricePerPerson?.[1]);
    return solo && solo !== amount(t.price) ? [`${t.title}: ${t.price} vs ${t.pricePerPerson[1]}`] : [];
  }));
  report("A larger group pays more per person", trips.flatMap((t) => {
    const tiers = Object.entries(t.pricePerPerson ?? {}).sort((a, b) => a[0] - b[0]).map(([, price]) => amount(price));
    return tiers.some((price, i) => i && price > tiers[i - 1]) ? [t.title] : [];
  }));
  report("Detail page quotes a price that is not in the listing", trips.flatMap((t) => {
    const detail = authoredSlugs.has(t.slug) && packageDetailsBySlug[t.slug];
    if (!detail) return [];
    const known = new Set([t.price, t.originalPrice, ...Object.values(t.pricePerPerson ?? {})].map(amount));
    const text = [...detail.highlights, ...detail.itinerary.map((day) => day.description)].join(" ");
    const quoted = [...text.matchAll(/(?:Rs\.?|INR|₹)\s*([\d,]{4,})/g)].map((m) => amount(m[1]));
    const options = (detail.pricingOptions ?? []).map((option) => amount(option.price));
    const odd = [...new Set([...quoted, ...options].filter((value) => value && !known.has(value)))];
    return odd.length ? [`${t.title}: listed ${t.price}, detail also says ${odd.join(", ")}`] : [];
  }));
} finally {
  await server.close();
}
