import * as assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const importTargets = [
  "apps/web/src",
  "packages/content-engine/src",
  "packages/telegram/src",
  "packages/ton/src",
  "packages/taxonomy/src",
  "scripts",
  "tests/integration",
];

async function collectFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const absolutePath = join(directory, entry.name);
      if (entry.isDirectory()) {
        return collectFiles(absolutePath);
      }

      return entry.name.endsWith(".ts") ? [absolutePath] : [];
    }),
  );

  return files.flat();
}

test("workspace code does not deep-import across app and package roots", async () => {
  const files = (
    await Promise.all(importTargets.map((target) => collectFiles(join(repoRoot, target))))
  ).flat();

  const violations: string[] = [];
  const importPattern = /from\s+["']([^"']+)["']/g;

  for (const file of files) {
    const source = await readFile(file, "utf8");
    const rootBoundary = file.includes(`${resolve(repoRoot, "apps")}/`)
      ? file.slice(0, file.indexOf("/src/"))
      : file.includes(`${resolve(repoRoot, "packages")}/`)
        ? file.slice(0, file.indexOf("/src/"))
        : null;

    for (const match of source.matchAll(importPattern)) {
      const specifier = match[1];
      if (!specifier?.startsWith(".")) {
        continue;
      }

      const resolvedImport = resolve(dirname(file), specifier);
      const crossesWorkspaceRoot =
        resolvedImport.startsWith(resolve(repoRoot, "apps")) ||
        resolvedImport.startsWith(resolve(repoRoot, "packages"));

      if (rootBoundary && crossesWorkspaceRoot && !resolvedImport.startsWith(rootBoundary)) {
        violations.push(`${file} -> ${specifier}`);
      }
    }
  }

  assert.deepEqual(
    violations,
    [],
    "Cross-package and cross-app imports must use workspace package names.",
  );
});
