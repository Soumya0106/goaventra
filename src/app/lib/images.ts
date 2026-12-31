/**
 * Web-sized photos (made by scripts/optimize_images.py) and their responsive variants.
 * Import photos from here, not the large PNG originals.
 */
const files = import.meta.glob("../photos/web/*.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>;

const WIDTHS = [480, 800, 960, 1200, 1536];
const sets = new Map<string, string>();

function photo(name: string): string {
  const url = (width: number) => files[`../photos/web/${name}-${width}.webp`];
  const src = url(1200);
  sets.set(src, WIDTHS.map((width) => `${url(width)} ${width}w`).join(", "));
  return src;
}

// Cropped from the 2027 brochure, which only holds them at this one size.
const single = (name: string) => files[`../photos/web/${name}.webp`];
export const brochureEurope = single("brochure-europe");
export const brochureKerala = single("brochure-kerala");
export const brochureMaldives = single("brochure-maldives");
export const brochureRajasthan = single("brochure-rajasthan");
export const brochureUttarakhand = single("brochure-uttarakhand");

export const badrinath = photo("badrinath");
export const chardham = photo("chardham");
export const gangotriYamunotri = photo("gangotri-yamunotri");
export const kashmir = photo("kashmir");
export const kedarnath = photo("kedarnath");
export const kedarnathBadrinath = photo("kedarnathandbadrinath");
export const logo = files["../photos/web/logo-360.webp"];

/** Full-width headers are cropped on phones, so they need more than the screen width. */
export const HERO_SIZES = "(max-width: 767px) 140vw, 100vw";
/** The shorter headers on inner pages are cropped less. */
export const HEADER_SIZES = "(max-width: 767px) 120vw, 100vw";

export function srcSetFor(src?: string): string | undefined {
  if (!src) return undefined;
  const own = sets.get(src);
  if (own) return own;
  const largest = src.startsWith("https://images.unsplash.com/") ? Number(/[?&]w=(\d+)/.exec(src)?.[1]) : 0;
  if (!largest) return undefined;
  return [...[480, 800].filter((width) => width < largest), largest]
    .map((width) => `${src.replace(/([?&]w=)\d+/, `$1${width}`)} ${width}w`)
    .join(", ");
}
