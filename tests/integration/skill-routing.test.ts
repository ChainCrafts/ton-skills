import * as assert from "node:assert/strict";
import { test } from "node:test";

import {
  ContentValidationError,
  assertUniqueCanonicalRoutes,
  getCanonicalContentRoute,
} from "@tonskills/content-engine";

test("canonical routes use collection names exactly", () => {
  assert.equal(getCanonicalContentRoute("skill", "ship"), "/skills/ship");
  assert.equal(
    getCanonicalContentRoute("recipe", "verify-transaction-flow"),
    "/recipes/verify-transaction-flow",
  );
  assert.equal(getCanonicalContentRoute("checklist", "pre-deploy"), "/checklists/pre-deploy");
  assert.equal(
    getCanonicalContentRoute("compare", "wallet-v5-vs-highload-v3"),
    "/compare/wallet-v5-vs-highload-v3",
  );
  assert.equal(getCanonicalContentRoute("glossary", "wallet-v5"), "/glossary/wallet-v5");
});

test("compare routes require exactly one -vs- segment", () => {
  assert.throws(
    () => getCanonicalContentRoute("compare", "wallet-v5-and-highload-v3"),
    (error: unknown) =>
      error instanceof ContentValidationError &&
      error.issues.some((issue) => issue.includes('must contain exactly one "-vs-" segment')),
  );
});

test("canonical route collisions fail with both sources attached", () => {
  assert.throws(
    () =>
      assertUniqueCanonicalRoutes([
        {
          kind: "recipe",
          slug: "verify-transaction-flow",
          source: "content/recipes/verify-transaction-flow",
        },
        {
          kind: "recipe",
          slug: "verify-transaction-flow",
          source: "content/recipes/verify-transaction-flow-copy",
        },
      ]),
    (error: unknown) =>
      error instanceof ContentValidationError &&
      error.issues.some((issue) =>
        issue.includes('Route collision at "/recipes/verify-transaction-flow"'),
      ),
  );
});
