import * as assert from "node:assert/strict";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import {
  ContentValidationError,
  getRepoPaths,
  listDiscoveredContentRefs,
  validateGlossaryEntry,
} from "@tonskills/content-engine";

async function createGlossaryFixture(name: string, source: string): Promise<string> {
  const baseDir = await mkdtemp(join(tmpdir(), "tonskills-glossary-schema-"));
  const filePath = join(baseDir, `${name}.mdx`);
  await writeFile(filePath, source, "utf8");
  return filePath;
}

test("wallet-v5 glossary entry validates with canonical glossary routing", async () => {
  const { contentDir } = getRepoPaths();
  const knownContentRefs = await listDiscoveredContentRefs(contentDir);
  const glossaryEntry = await validateGlossaryEntry(join(contentDir, "glossary", "wallet-v5.mdx"), {
    knownContentRefs,
  });

  assert.equal(glossaryEntry.route, "/glossary/wallet-v5");
  assert.deepEqual(glossaryEntry.frontmatter.aliases, ["wallet v5", "wallet-v5"]);
  assert.deepEqual(glossaryEntry.frontmatter.related, [
    "skill:wallets",
    "recipe:accept-ton-payment",
    "glossary:seqno",
  ]);
});

test("lite-client glossary entry validates with canonical glossary routing", async () => {
  const { contentDir } = getRepoPaths();
  const knownContentRefs = await listDiscoveredContentRefs(contentDir);
  const glossaryEntry = await validateGlossaryEntry(join(contentDir, "glossary", "lite-client.mdx"), {
    knownContentRefs,
  });

  assert.equal(glossaryEntry.route, "/glossary/lite-client");
  assert.deepEqual(glossaryEntry.frontmatter.aliases, ["lite-client", "lite client"]);
  assert.deepEqual(glossaryEntry.frontmatter.related, [
    "skill:apis-rpcs",
    "skill:explorers",
    "compare:lite-client-vs-api-provider",
    "glossary:api-provider",
  ]);
});

test("glossary validation requires required frontmatter fields", async () => {
  const filePath = await createGlossaryFixture(
    "missing-term",
    `---
kind: glossary
summary: Missing the required term field.
---

Missing term example.
`,
  );

  await assert.rejects(
    () => validateGlossaryEntry(filePath),
    (error: unknown) =>
      error instanceof ContentValidationError &&
      error.issues.some((issue) =>
        issue.includes("glossary frontmatter.term must be a non-empty string"),
      ),
  );
});

test("glossary validation rejects duplicate aliases", async () => {
  const filePath = await createGlossaryFixture(
    "duplicate-aliases",
    `---
kind: glossary
term: Duplicate Alias
summary: Reject duplicate aliases in glossary metadata.
aliases:
  - duplicate alias
  - duplicate alias
---

Duplicate aliases should fail validation.
`,
  );

  await assert.rejects(
    () => validateGlossaryEntry(filePath),
    (error: unknown) =>
      error instanceof ContentValidationError &&
      error.issues.some((issue) =>
        issue.includes("glossary frontmatter.aliases must not contain duplicates"),
      ),
  );
});

test("glossary validation rejects unknown related refs", async () => {
  const { contentDir } = getRepoPaths();
  const knownContentRefs = await listDiscoveredContentRefs(contentDir);
  const filePath = await createGlossaryFixture(
    "bad-related",
    `---
kind: glossary
term: Bad Related
summary: Reject unknown related references.
related:
  - skill:not-a-real-skill
---

Unknown related refs should fail validation.
`,
  );

  await assert.rejects(
    () => validateGlossaryEntry(filePath, { knownContentRefs }),
    (error: unknown) =>
      error instanceof ContentValidationError &&
      error.issues.some((issue) => issue.includes('unknown reference "skill:not-a-real-skill"')),
  );
});
