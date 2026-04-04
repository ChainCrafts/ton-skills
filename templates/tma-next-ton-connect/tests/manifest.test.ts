import * as assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";

import {
  buildDemoTransactionRequest,
  resolveTonConnectManifestUrl,
} from "@tonskills/ton";

test("starter manifest stays populated and demo transaction helper stays usable", async () => {
  const manifest = JSON.parse(
    await readFile(join(process.cwd(), "public", "tonconnect-manifest.json"), "utf8"),
  ) as {
    url: string;
    name: string;
    iconUrl: string;
  };

  assert.equal(manifest.name, "TONSkills TMA Starter");
  assert.equal(resolveTonConnectManifestUrl({ origin: manifest.url }), `${manifest.url}/tonconnect-manifest.json`);

  const request = buildDemoTransactionRequest();
  assert.equal(request.messages.length, 1);
  assert.ok(request.validUntil > 0);
});
