import * as assert from "node:assert/strict";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import {
  ContentValidationError,
  validateCompareDirectory,
  validateRecipeDirectory,
} from "@tonskills/content-engine";

async function createDirectoryFixture(
  collection: "recipes" | "compare",
  slug: string,
  metadata: Record<string, unknown>,
  indexSource = "# Fixture\n",
): Promise<string> {
  const baseDir = await mkdtemp(join(tmpdir(), "tonskills-collection-schema-"));
  const directory = join(baseDir, collection, slug);

  await mkdir(directory, { recursive: true });
  await writeFile(
    join(directory, "metadata.json"),
    `${JSON.stringify(metadata, null, 2)}\n`,
    "utf8",
  );
  await writeFile(join(directory, "index.mdx"), indexSource, "utf8");

  return directory;
}

test("recipe validation fails on unknown skill refs", async () => {
  const directory = await createDirectoryFixture("recipes", "bad-skill-ref", {
    kind: "recipe",
    title: "Bad Skill Ref",
    summary: "Reject recipe metadata that points at non-existent skills.",
    audiences: ["builders"],
    difficulty: "intro",
    tags: ["tooling"],
    prerequisites: [],
    related: [],
    skills: ["missing-skill"],
  });

  await assert.rejects(
    () => validateRecipeDirectory(directory),
    (error: unknown) =>
      error instanceof ContentValidationError &&
      error.issues.some((issue) => issue.includes('skills contains unknown value "missing-skill"')),
  );
});

test("compare validation fails when the slug is missing the vs separator", async () => {
  const directory = await createDirectoryFixture("compare", "wallet-v5-and-highload-v3", {
    kind: "compare",
    title: "Bad Compare Slug",
    summary: "Reject compare directories whose slug does not use the canonical separator.",
    audiences: ["builders"],
    difficulty: "practical",
    tags: ["tooling"],
    prerequisites: [],
    related: [],
    skills: ["wallet-v5", "wallets"],
    subjects: ["Wallet V5", "Highload V3"],
  });

  await assert.rejects(
    () => validateCompareDirectory(directory),
    (error: unknown) =>
      error instanceof ContentValidationError &&
      error.issues.some((issue) => issue.includes('must contain exactly one "-vs-" segment')),
  );
});

test("compare validation fails when subjects are not distinct", async () => {
  const directory = await createDirectoryFixture("compare", "wallet-v5-vs-wallet-v5", {
    kind: "compare",
    title: "Bad Compare Subjects",
    summary: "Reject compare metadata whose subjects collapse to the same thing.",
    audiences: ["builders"],
    difficulty: "practical",
    tags: ["tooling"],
    prerequisites: [],
    related: [],
    skills: ["wallet-v5"],
    subjects: ["Wallet V5", "Wallet V5"],
  });

  await assert.rejects(
    () => validateCompareDirectory(directory),
    (error: unknown) =>
      error instanceof ContentValidationError &&
      error.issues.some((issue) => issue.includes("must contain two distinct subjects")),
  );
});
