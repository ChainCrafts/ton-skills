import * as assert from "node:assert/strict";
import { test } from "node:test";

import {
  ContentValidationError,
  assertNoDuplicateSlugs,
  assertUniqueCanonicalRoutes,
  getCanonicalContentRoute,
} from "@tonskills/content-engine";

test("duplicate slugs in the same collection fail validation", () => {
  assert.throws(
    () =>
      assertNoDuplicateSlugs([
        { kind: "skill", slug: "wallets", source: "content/skills/wallets" },
        { kind: "skill", slug: "wallets", source: "content/skills/wallets-copy" },
      ]),
    (error: unknown) =>
      error instanceof ContentValidationError &&
      error.issues.some((issue) => issue.includes('Duplicate slug "wallets" for skill')),
  );
});

test("the same slug in different collections resolves to distinct canonical routes", () => {
  assert.equal(getCanonicalContentRoute("skill", "wallets"), "/skills/wallets");
  assert.equal(getCanonicalContentRoute("glossary", "wallets"), "/glossary/wallets");

  assert.doesNotThrow(() =>
    assertUniqueCanonicalRoutes([
      { kind: "skill", slug: "wallets", source: "content/skills/wallets" },
      { kind: "glossary", slug: "wallets", source: "content/glossary/wallets.mdx" },
    ]),
  );
});
