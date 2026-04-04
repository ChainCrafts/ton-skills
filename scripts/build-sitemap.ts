import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { getRepoPaths, type RepoPaths } from "@tonskills/content-engine";

import { buildPublicSiteManifest } from "./lib/public-site.js";
import { getSiteUrl, toAbsoluteUrl } from "./lib/site-url.js";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export async function buildSitemapOutput(
  repoPaths: RepoPaths = getRepoPaths(),
): Promise<string> {
  const siteUrl = getSiteUrl();
  const manifest = await buildPublicSiteManifest(repoPaths);
  const outputDir = join(repoPaths.repoRoot, "apps", "web", "public");
  const routes = [
    ...manifest.discoveryRoutes.map((route) => route.route),
    ...manifest.contentRoutes.map((route) => route.route),
    ...manifest.rawSkillRoutes.map((route) => route.route),
  ];
  const uniqueRoutes = [...new Set(routes)].sort((left, right) => left.localeCompare(right));
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...uniqueRoutes.map((route) => `  <url><loc>${escapeXml(toAbsoluteUrl(route, siteUrl))}</loc></url>`),
    "</urlset>",
    "",
  ].join("\n");

  await mkdir(outputDir, { recursive: true });
  await writeFile(join(outputDir, "sitemap.xml"), xml, "utf8");

  return xml;
}

async function main() {
  const xml = await buildSitemapOutput();
  const urlCount = xml.match(/<url>/g)?.length ?? 0;
  console.log(`Wrote apps/web/public/sitemap.xml with ${urlCount} URLs.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  });
}
