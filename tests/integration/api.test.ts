import * as assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { after, before, test } from "node:test";

import { getRepoPaths } from "@tonskills/content-engine";

const repoPaths = getRepoPaths();
const appDirectory = join(repoPaths.repoRoot, "apps", "web");
const port = 3487;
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
      const response = await fetch(`${baseUrl}/skill`);
      if (response.ok) {
        return;
      }
    } catch {}

    await delay(500);
  }

  throw new Error(`Timed out waiting for ${baseUrl}.\n${serverOutput}`);
}

before(async () => {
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

test("GET /skill renders the skill explainer and shipped skill cards", async () => {
  const response = await fetch(`${baseUrl}/skill`);
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /One route for people\. One route for exact source markdown\./);
  assert.match(html, /TON Connect/);
  assert.match(html, /Raw SKILL\.md/);
});

test("GET /skill/ton-connect renders metadata and skill links", async () => {
  const response = await fetch(`${baseUrl}/skill/ton-connect`);
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /Integrate wallet connection, signed actions, and session handling/);
  assert.match(html, /\/skill\/wallets/);
  assert.match(html, /\/skill\/telegram-mini-apps/);
  assert.match(html, /\/templates#tma-next-ton-connect/);
  assert.match(html, /\/examples#minimal-ton-connect/);
});

test("GET /skill/telegram-mini-apps links back to the shipped starter", async () => {
  const response = await fetch(`${baseUrl}/skill/telegram-mini-apps`);
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /Build TON flows inside Telegram without confusing wallet, app, and platform state/);
  assert.match(html, /\/templates#tma-next-ton-connect/);
});

test("GET /templates renders the first real starter card", async () => {
  const response = await fetch(`${baseUrl}/templates`);
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /TMA Next TON Connect/);
  assert.match(html, /templates\/tma-next-ton-connect/);
  assert.match(html, /\/examples#minimal-ton-connect/);
});

test("GET /examples renders the single proof fixture", async () => {
  const response = await fetch(`${baseUrl}/examples`);
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /Minimal TON Connect/);
  assert.match(html, /examples\/minimal-ton-connect/);
  assert.match(html, /\/templates#tma-next-ton-connect/);
});

test("GET /skill/ton-connect/SKILL.md returns the exact raw markdown source", async () => {
  const response = await fetch(`${baseUrl}/skill/ton-connect/SKILL.md`);
  const rawMarkdown = await response.text();
  const source = await readFile(join(repoPaths.contentDir, "skills", "ton-connect", "SKILL.md"), "utf8");

  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "text/markdown; charset=utf-8");
  assert.equal(rawMarkdown, source);
});

test("GET /SKILL.md returns the exact root routing document", async () => {
  const response = await fetch(`${baseUrl}/SKILL.md`);
  const rawMarkdown = await response.text();
  const source = await readFile(join(repoPaths.contentDir, "root", "SKILL.md"), "utf8");

  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "text/markdown; charset=utf-8");
  assert.equal(rawMarkdown, source);
});
