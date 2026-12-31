/**
 * Public address of the site, used for canonical links, social cards and the sitemap.
 * Taken from the structured data already in index.html. Override with VITE_SITE_URL.
 */
export const SITE_URL: string = (import.meta.env.VITE_SITE_URL || "https://goaventra.com").replace(/\/$/, "");
