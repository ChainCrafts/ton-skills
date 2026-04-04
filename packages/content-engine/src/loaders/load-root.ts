import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { validateRootContent } from "../schema/content-schema.js";

import type { LoaderOptions } from "./shared.js";
import { resolveLoaderContext } from "./shared.js";

type RootOptionalDocument = "ABOUT.md" | "CONTRIBUTING.md" | "ROADMAP.md" | "TAXONOMY.md";
export type RootDocumentName = "SKILL.md" | "STYLE_GUIDE.md" | RootOptionalDocument;

export interface RootDocumentSource {
  filePath: string;
  source: string;
}

function resolveRootDocumentPath(root: Awaited<ReturnType<typeof validateRootContent>>, name: RootDocumentName) {
  const requiredPath = root.files.required[name as keyof typeof root.files.required];
  if (requiredPath) {
    return requiredPath;
  }

  return root.files.optional[name as RootOptionalDocument] ?? null;
}

export async function loadRootDocumentSource(
  name: RootDocumentName,
  options: LoaderOptions = {},
): Promise<RootDocumentSource | null> {
  const context = await resolveLoaderContext(options);
  const root = await validateRootContent(join(context.repoPaths.contentDir, "root"));
  const filePath = resolveRootDocumentPath(root, name);
  if (!filePath) {
    return null;
  }

  return {
    filePath,
    source: await readFile(filePath, "utf8"),
  };
}

export async function readRootDocumentSource(
  name: RootDocumentName,
  options: LoaderOptions = {},
): Promise<string | null> {
  return (await loadRootDocumentSource(name, options))?.source ?? null;
}
