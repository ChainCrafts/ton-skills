import * as assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import {
  ContentValidationError,
  type RepoPaths,
  buildContentManifest,
  buildGeneratedIndexes,
  getRepoPaths,
  validateContent,
} from "@tonskills/content-engine";
import { SKILL_SLUGS } from "@tonskills/taxonomy";
import { buildSearchArtifacts } from "../../scripts/build-search.js";

const EXPECTED_GENERATED_FILES = [
  "data/generated/content-manifest.json",
  "data/generated/skills.json",
  "data/generated/recipes.json",
  "data/generated/checklists.json",
  "data/generated/compare.json",
  "data/generated/glossary.json",
  "data/generated/relationships.json",
  "data/generated/tag-index.json",
  "data/generated/glossary-index.json",
] as const;
const SEARCH_INDEX_FILE = "data/search-index/site-index.json";

async function readGeneratedFiles(repoPaths: RepoPaths): Promise<Record<string, string>> {
  return Object.fromEntries(
    await Promise.all(
      EXPECTED_GENERATED_FILES.map(async (relativePath) => [
        relativePath,
        await readFile(join(repoPaths.repoRoot, relativePath), "utf8"),
      ]),
    ),
  );
}

async function createInvalidContentRepo(): Promise<RepoPaths> {
  const repoRoot = await mkdtemp(join(tmpdir(), "tonskills-invalid-content-"));
  const repoPaths = getRepoPaths(repoRoot);

  await mkdir(join(repoPaths.contentDir, "root"), { recursive: true });
  await mkdir(join(repoPaths.contentDir, "skills", "broken-skill"), { recursive: true });
  await mkdir(join(repoPaths.contentDir, "recipes"), { recursive: true });
  await mkdir(join(repoPaths.contentDir, "checklists"), { recursive: true });
  await mkdir(join(repoPaths.contentDir, "compare"), { recursive: true });
  await mkdir(join(repoPaths.contentDir, "glossary"), { recursive: true });
  await mkdir(repoPaths.generatedDir, { recursive: true });

  await writeFile(join(repoPaths.generatedDir, ".gitignore"), "*\n!.gitignore\n", "utf8");
  await writeFile(join(repoPaths.contentDir, "root", "SKILL.md"), "# Root Skill\n", "utf8");
  await writeFile(join(repoPaths.contentDir, "root", "STYLE_GUIDE.md"), "# Style Guide\n", "utf8");
  await writeFile(
    join(repoPaths.contentDir, "skills", "broken-skill", "metadata.json"),
    `${JSON.stringify(
      {
        kind: "skill",
        title: "Broken Skill",
        summary: "A deliberately invalid skill fixture for build and script tests.",
        audiences: ["builders"],
        difficulty: "intro",
        tags: ["tooling"],
        prerequisites: [],
        related: [],
      },
      null,
      2,
    )}\n`,
    "utf8",
  );
  await writeFile(
    join(repoPaths.contentDir, "skills", "broken-skill", "index.mdx"),
    "# Broken Skill\n",
    "utf8",
  );

  return repoPaths;
}

test("buildGeneratedIndexes writes the full deterministic artifact set", async () => {
  const repoPaths = getRepoPaths();
  const firstBuild = await buildGeneratedIndexes(repoPaths);
  const firstOutput = await readGeneratedFiles(repoPaths);
  const secondBuild = await buildGeneratedIndexes(repoPaths);
  const secondOutput = await readGeneratedFiles(repoPaths);
  const writtenGlossary = JSON.parse(
    await readFile(join(repoPaths.generatedDir, "glossary.json"), "utf8"),
  ) as unknown[];

  assert.deepEqual(firstBuild.manifest.generatedFiles, [...EXPECTED_GENERATED_FILES]);
  assert.deepEqual(
    firstBuild.manifest.collections.map((collection) => collection.name),
    ["root", "skills", "recipes", "checklists", "compare", "glossary"],
  );
  assert.equal(firstBuild.manifest.taxonomy.skills, SKILL_SLUGS.length);
  assert.equal("generatedAt" in firstBuild.manifest, false);
  assert.deepEqual(firstOutput, secondOutput);
  assert.deepEqual(firstBuild.manifest, secondBuild.manifest);
  assert.ok(Array.isArray(writtenGlossary));
});

test("buildContentManifest remains compatible with the generated index pipeline", async () => {
  const manifest = await buildContentManifest();

  assert.equal(manifest.generatedFile, "data/generated/content-manifest.json");
  assert.deepEqual(manifest.generatedFiles, [...EXPECTED_GENERATED_FILES]);
});

test("buildSearchArtifacts writes a deterministic search index alongside generated content", async () => {
  const repoPaths = getRepoPaths();
  await buildGeneratedIndexes(repoPaths);
  const firstBuild = await buildSearchArtifacts(repoPaths);
  const firstOutput = await readFile(join(repoPaths.repoRoot, SEARCH_INDEX_FILE), "utf8");
  const secondBuild = await buildSearchArtifacts(repoPaths);
  const secondOutput = await readFile(join(repoPaths.repoRoot, SEARCH_INDEX_FILE), "utf8");

  assert.ok(firstBuild.documents.length > 0);
  assert.equal(firstOutput, secondOutput);
  assert.deepEqual(firstBuild, secondBuild);
});

test("validateContent validates the current repo without writing output directly", async () => {
  const artifacts = await validateContent();

  assert.equal(artifacts.manifest.generatedFiles.length, EXPECTED_GENERATED_FILES.length);
  assert.ok(artifacts.skills.length > 0);
  assert.ok(artifacts.glossary.length > 0);
});

test("buildGeneratedIndexes does not leave generated artifacts behind on invalid content", async () => {
  const repoPaths = await createInvalidContentRepo();

  await assert.rejects(
    () => buildGeneratedIndexes(repoPaths),
    (error: unknown) =>
      error instanceof ContentValidationError &&
      error.issues.some((issue) => issue.includes("skill SKILL.md is required.")),
  );

  assert.deepEqual((await readdir(repoPaths.generatedDir)).sort(), [".gitignore"]);
});

test("validate-content script exits non-zero for invalid content", async () => {
  const workspaceRepoRoot = getRepoPaths().repoRoot;
  const invalidRepoPaths = await createInvalidContentRepo();
  const result = spawnSync(
    process.execPath,
    ["--conditions=development", "--import", "tsx", "scripts/validate-content.ts"],
    {
      cwd: workspaceRepoRoot,
      env: {
        ...process.env,
        TMPDIR: "/tmp",
        TONSKILLS_REPO_ROOT: invalidRepoPaths.repoRoot,
      },
      encoding: "utf8",
    },
  );

  assert.equal(result.status, 1);
  assert.deepEqual((await readdir(invalidRepoPaths.generatedDir)).sort(), [".gitignore"]);
});
