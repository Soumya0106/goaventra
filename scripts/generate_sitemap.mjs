/**
 * Writes public/sitemap.xml and public/robots.txt from the package data.
 * Runs automatically before `npm run build`.
 */
import { writeFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", optimizeDeps: { noDiscovery: true }, logLevel: "error" });
try {
  const { allPackages } = await server.ssrLoadModule("/src/app/data/packages.ts");
  const { packageToDetailsPath } = await server.ssrLoadModule("/src/app/data/packageRouting.ts");
  const { SITE_URL } = await server.ssrLoadModule("/src/app/lib/site.ts");

  const paths = new Set([
    "/", "/packages", "/packages?type=international", "/chardham-yatra", "/about", "/gallery",
    "/contact", "/inquiry", "/terms-and-conditions", "/cancellation-policy",
    ...allPackages.map(packageToDetailsPath),
  ]);
  const escape = (text) => text.replace(/&/g, "&amp;");
  writeFileSync("public/sitemap.xml", [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...[...paths].map((path) => `  <url><loc>${escape(SITE_URL + path)}</loc></url>`),
    "</urlset>",
    "",
  ].join("\n"));
  writeFileSync("public/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
  console.log(`sitemap.xml: ${paths.size} addresses`);
} finally {
  await server.close();
}
