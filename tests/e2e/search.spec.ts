import * as assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { join } from "node:path";
import { after, before, test } from "node:test";

import { buildGeneratedIndexes, getRepoPaths } from "@tonskills/content-engine";

import { buildSearchArtifacts } from "../../scripts/build-search.js";

const repoPaths = getRepoPaths();
const appDirectory = join(repoPaths.repoRoot, "apps", "web");
const port = 3491;
const baseUrl = `http://127.0.0.1:${port}`;

let serverProcess: ReturnType<typeof spawn> | null = null;
let serverOutput = "";

function delay(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function waitForServer() {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    if (serverProcess?.exitCode !== null && serverProcess?.exitCode !== undefined) {
      throw new Error(
        `Web server exited early with code ${serverProcess.exitCode}.\n${serverOutput}`,
      );
    }

    try {
      const response = await fetch(`${baseUrl}/search?q=ton-connect`);
      if (response.ok) {
        return;
      }
    } catch {}

    await delay(500);
  }

  throw new Error(`Timed out waiting for ${baseUrl}.\n${serverOutput}`);
}

before(async () => {
  await buildGeneratedIndexes(repoPaths);
  await buildSearchArtifacts(repoPaths);

  serverProcess = spawn("npm", ["run", "dev", "--", "--hostname", "127.0.0.1", "--port", `${port}`], {
    cwd: appDirectory,
    env: {
      ...process.env,
      TONSKILLS_REPO_ROOT: repoPaths.repoRoot,
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  serverProcess.stdout?.on("data", (chunk) => {
    serverOutput += chunk.toString();
  });
  serverProcess.stderr?.on("data", (chunk) => {
    serverOutput += chunk.toString();
  });

  await waitForServer();
});

after(async () => {
  if (!serverProcess) {
    return;
  }

  if (serverProcess.exitCode === null) {
    serverProcess.kill("SIGTERM");
    await once(serverProcess, "exit");
  }
});

test("GET /search syncs query state and renders the top result for core queries", async () => {
  const response = await fetch(`${baseUrl}/search?q=ton-connect`);
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /Search the shipped TON corpus without a backend\./);
  assert.match(html, /value="ton-connect"/);
  assert.match(html, /\/skill\/ton-connect/);
});
