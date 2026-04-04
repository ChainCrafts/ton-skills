import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { getRepoPaths, type RepoPaths } from "@tonskills/content-engine";

import { buildPublicSiteManifest, type PublicRouteEntry } from "./lib/public-site.js";
import { getSiteUrl, toAbsoluteUrl } from "./lib/site-url.js";

function renderRouteLine(route: PublicRouteEntry, siteUrl: string): string {
  return `- ${route.title}: ${toAbsoluteUrl(route.route, siteUrl)}`;
}

function renderSummaryLine(route: PublicRouteEntry, siteUrl: string): string {
  return `- ${route.title}: ${toAbsoluteUrl(route.route, siteUrl)} - ${route.summary}`;
}

export async function buildLlmsOutputs(
  repoPaths: RepoPaths = getRepoPaths(),
): Promise<{ llms: string; llmsFull: string }> {
  const siteUrl = getSiteUrl();
  const manifest = await buildPublicSiteManifest(repoPaths);
  const outputDir = join(repoPaths.repoRoot, "apps", "web", "public");

  const llms = [
    "# TONSkills",
    "",
    manifest.description,
    "",
    `Collections: ${manifest.topCollections.join(", ")}.`,
    "",
    "## Discovery Routes",
    ...manifest.discoveryRoutes.map((route) => renderRouteLine(route, siteUrl)),
    "",
    "## Canonical Content Routes",
    ...manifest.contentRoutes.map((route) => renderRouteLine(route, siteUrl)),
    "",
    "## Raw Skill Endpoints",
    ...manifest.rawSkillRoutes.map((route) => renderRouteLine(route, siteUrl)),
    "",
  ].join("\n");

  const llmsFull = [
    "# TONSkills",
    "",
    manifest.description,
    "",
    `Collections: ${manifest.topCollections.join(", ")}.`,
    "",
    "## Discovery Routes",
    ...manifest.discoveryRoutes.map((route) => renderSummaryLine(route, siteUrl)),
    "",
    "## Canonical Content Routes",
    ...manifest.contentRoutes.map((route) => renderSummaryLine(route, siteUrl)),
    "",
    "## Raw Skill Endpoints",
    ...manifest.rawSkillRoutes.map((route) => renderSummaryLine(route, siteUrl)),
    "",
  ].join("\n");

  await mkdir(outputDir, { recursive: true });
  await writeFile(join(outputDir, "llms.txt"), `${llms}\n`, "utf8");
  await writeFile(join(outputDir, "llms-full.txt"), `${llmsFull}\n`, "utf8");

  return { llms: `${llms}\n`, llmsFull: `${llmsFull}\n` };
}

async function main() {
  const outputs = await buildLlmsOutputs();
  console.log(
    `Wrote apps/web/public/llms.txt (${outputs.llms.length} chars) and apps/web/public/llms-full.txt (${outputs.llmsFull.length} chars).`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  });
}
