import * as assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";

import { getRepoPaths } from "@tonskills/content-engine";

const repoPaths = getRepoPaths();

interface TonConnectManifest {
  url: string;
  name: string;
  iconUrl: string;
  termsOfUseUrl?: string;
  privacyPolicyUrl?: string;
}

async function readManifest(relativePath: string): Promise<TonConnectManifest> {
  const source = await readFile(join(repoPaths.repoRoot, relativePath), "utf8");
  return JSON.parse(source) as TonConnectManifest;
}

function assertAbsoluteHttpsUrl(value: string, label: string) {
  const parsed = new URL(value);
  assert.equal(parsed.protocol, "https:", `${label} must use https.`);
}

test("web and starter tonconnect manifests are populated and valid", async () => {
  const [webManifest, starterManifest] = await Promise.all([
    readManifest("apps/web/public/tonconnect-manifest.json"),
    readManifest("templates/tma-next-ton-connect/public/tonconnect-manifest.json"),
  ]);

  for (const [label, manifest] of [
    ["web", webManifest],
    ["starter", starterManifest],
  ] as const) {
    assert.ok(manifest.name.length > 0, `${label} manifest requires a name.`);
    assertAbsoluteHttpsUrl(manifest.url, `${label} manifest url`);
    assertAbsoluteHttpsUrl(manifest.iconUrl, `${label} manifest iconUrl`);
    assertAbsoluteHttpsUrl(
      manifest.termsOfUseUrl ?? `${manifest.url}/terms`,
      `${label} manifest termsOfUseUrl`,
    );
    assertAbsoluteHttpsUrl(
      manifest.privacyPolicyUrl ?? `${manifest.url}/privacy`,
      `${label} manifest privacyPolicyUrl`,
    );
  }
});
