import * as assert from "node:assert/strict";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import {
  ContentValidationError,
  getRepoPaths,
  listDiscoveredContentRefs,
  validateRootContent,
  validateSkillDirectory,
} from "@tonskills/content-engine";

async function createSkillFixture(
  name: string,
  metadataSource: string,
  files: Partial<Record<"index.mdx" | "SKILL.md" | "checklist.mdx", string>> = {},
): Promise<string> {
  const baseDir = await mkdtemp(join(tmpdir(), "tonskills-skill-schema-"));
  const skillDir = join(baseDir, name);

  await mkdir(skillDir, { recursive: true });
  await writeFile(join(skillDir, "metadata.json"), metadataSource, "utf8");

  if (files["index.mdx"] !== undefined) {
    await writeFile(join(skillDir, "index.mdx"), files["index.mdx"], "utf8");
  }

  if (files["SKILL.md"] !== undefined) {
    await writeFile(join(skillDir, "SKILL.md"), files["SKILL.md"], "utf8");
  }

  if (files["checklist.mdx"] !== undefined) {
    await writeFile(join(skillDir, "checklist.mdx"), files["checklist.mdx"], "utf8");
  }

  return skillDir;
}

test("root content requires the phase-0 root files", async () => {
  const { contentDir } = getRepoPaths();
  const rootContent = await validateRootContent(join(contentDir, "root"));

  assert.equal(rootContent.kind, "root");
  assert.ok(rootContent.files.required["SKILL.md"].endsWith("content/root/SKILL.md"));
  assert.ok(rootContent.files.required["STYLE_GUIDE.md"].endsWith("content/root/STYLE_GUIDE.md"));
});

test("content/skills/ship validates from the schema alone", async () => {
  const { contentDir } = getRepoPaths();
  const knownContentRefs = await listDiscoveredContentRefs(contentDir);
  const shipSkill = await validateSkillDirectory(join(contentDir, "skills", "ship"), {
    knownContentRefs,
  });

  assert.equal(shipSkill.kind, "skill");
  assert.equal(shipSkill.route, "/skills/ship");
  assert.deepEqual(shipSkill.metadata.prerequisites, ["testing", "qa"]);
  assert.deepEqual(shipSkill.metadata.tags, ["qa", "tooling"]);
});

test("skill validation fails when required files are missing", async () => {
  const directory = await createSkillFixture(
    "missing-files",
    JSON.stringify(
      {
        kind: "skill",
        title: "Missing Files",
        summary: "Exercise missing file validation for the skill contract.",
        audiences: ["builders"],
        difficulty: "intro",
        tags: ["tooling"],
        prerequisites: [],
        related: [],
      },
      null,
      2,
    ),
    {
      "index.mdx": "# Missing Files\n",
    },
  );

  await assert.rejects(
    () => validateSkillDirectory(directory),
    (error: unknown) =>
      error instanceof ContentValidationError &&
      error.issues.some((issue) => issue.includes("skill SKILL.md is required.")),
  );
});

test("skill validation fails on unknown metadata fields", async () => {
  const directory = await createSkillFixture(
    "unknown-field",
    JSON.stringify(
      {
        kind: "skill",
        title: "Unknown Field",
        summary: "Reject metadata fields that are not part of the phase-0 schema.",
        audiences: ["builders"],
        difficulty: "intro",
        tags: ["tooling"],
        prerequisites: [],
        related: [],
        status: "draft",
      },
      null,
      2,
    ),
    {
      "index.mdx": "# Unknown Field\n",
      "SKILL.md": "# Unknown Field\n",
    },
  );

  await assert.rejects(
    () => validateSkillDirectory(directory),
    (error: unknown) =>
      error instanceof ContentValidationError &&
      error.issues.some((issue) => issue.includes("contains unknown field(s): status")),
  );
});

test("skill validation fails on invalid enum values", async () => {
  const directory = await createSkillFixture(
    "bad-enum",
    JSON.stringify(
      {
        kind: "skill",
        title: "Bad Enum",
        summary: "Reject unsupported taxonomy values in metadata.",
        audiences: ["builders"],
        difficulty: "expert",
        tags: ["tooling"],
        prerequisites: [],
        related: [],
      },
      null,
      2,
    ),
    {
      "index.mdx": "# Bad Enum\n",
      "SKILL.md": "# Bad Enum\n",
    },
  );

  await assert.rejects(
    () => validateSkillDirectory(directory),
    (error: unknown) =>
      error instanceof ContentValidationError &&
      error.issues.some((issue) =>
        issue.includes("difficulty must be one of intro, practical, advanced"),
      ),
  );
});

test("skill validation fails on bad prerequisite refs", async () => {
  const directory = await createSkillFixture(
    "bad-prereq",
    JSON.stringify(
      {
        kind: "skill",
        title: "Bad Prerequisite",
        summary: "Reject prerequisite slugs that do not exist in the skill taxonomy.",
        audiences: ["builders"],
        difficulty: "practical",
        tags: ["tooling"],
        prerequisites: ["missing-skill"],
        related: [],
      },
      null,
      2,
    ),
    {
      "index.mdx": "# Bad Prerequisite\n",
      "SKILL.md": "# Bad Prerequisite\n",
    },
  );

  await assert.rejects(
    () => validateSkillDirectory(directory),
    (error: unknown) =>
      error instanceof ContentValidationError &&
      error.issues.some((issue) =>
        issue.includes('prerequisites contains unknown value "missing-skill"'),
      ),
  );
});
