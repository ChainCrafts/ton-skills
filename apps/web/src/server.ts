import { createServer } from "node:http";

import { ensureContentManifest, getRepoPaths } from "@tonskills/content-engine";
import {
  AUDIENCES,
  CONTENT_TAGS,
  CORE_SKILLS,
  DIFFICULTY_LEVELS,
  SKILL_SLUGS,
} from "@tonskills/taxonomy";

const host = process.env.HOST ?? "127.0.0.1";
const port = Number.parseInt(process.env.PORT ?? "3000", 10);

const repoPaths = getRepoPaths();
const manifest = await ensureContentManifest();

function sendHtml(body: string) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>tonskills bootstrap</title>
    <style>
      :root {
        color-scheme: light;
        font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      body {
        margin: 0;
        padding: 3rem 1.5rem;
        background: #f5f7fb;
        color: #132238;
      }
      main {
        max-width: 56rem;
        margin: 0 auto;
        background: #ffffff;
        border: 1px solid #d5deea;
        border-radius: 1rem;
        padding: 2rem;
        box-shadow: 0 18px 40px rgba(19, 34, 56, 0.08);
      }
      h1,
      h2 {
        margin-top: 0;
      }
      code {
        background: #edf2f7;
        border-radius: 0.35rem;
        padding: 0.1rem 0.35rem;
      }
      ul {
        padding-left: 1.25rem;
      }
      .meta {
        color: #4d5d73;
      }
    </style>
  </head>
  <body>
    <main>
      ${body}
    </main>
  </body>
</html>`;
}

function renderHome() {
  const collectionList = manifest.collections
    .map(
      (collection) =>
        `<li><code>${collection.directory}</code> (${collection.fileCount} files)</li>`,
    )
    .join("");

  return sendHtml(`
    <h1>tonskills monorepo bootstrap</h1>
    <p class="meta">
      <strong>apps/web</strong> is running from a minimal Node process so the repo can install,
      build, and typecheck before any framework-heavy product work begins.
    </p>

    <h2>Workspace graph</h2>
    <ul>
      <li><code>@tonskills/web</code> depends on <code>@tonskills/content-engine</code> and <code>@tonskills/taxonomy</code>.</li>
      <li><code>@tonskills/content-engine</code> depends on <code>@tonskills/taxonomy</code>.</li>
      <li>Generated content manifest: <code>${manifest.generatedFile}</code></li>
    </ul>

    <h2>Current content inventory</h2>
    <ul>${collectionList}</ul>

    <h2>Taxonomy snapshot</h2>
    <ul>
      <li><code>audiences</code>: ${AUDIENCES.length}</li>
      <li><code>skills</code>: ${SKILL_SLUGS.length}</li>
      <li><code>coreSkills</code>: ${CORE_SKILLS.length}</li>
      <li><code>tags</code>: ${CONTENT_TAGS.length}</li>
      <li><code>difficulties</code>: ${DIFFICULTY_LEVELS.length}</li>
    </ul>

    <h2>Useful endpoints</h2>
    <ul>
      <li><a href="/health">/health</a></li>
      <li><a href="/manifest">/manifest</a></li>
    </ul>

    <h2>Repo conventions</h2>
    <ul>
      <li>Human-authored content stays in <code>${repoPaths.contentDir}</code>.</li>
      <li>Generated data stays in <code>${repoPaths.generatedDir}</code>.</li>
      <li>Apps and packages import each other through workspace package names, never deep relative paths.</li>
    </ul>
  `);
}

const server = createServer((request, response) => {
  const requestUrl = new URL(
    request.url ?? "/",
    `http://${request.headers.host ?? `${host}:${port}`}`,
  );

  if (requestUrl.pathname === "/health") {
    response.writeHead(200, { "content-type": "application/json; charset=utf-8" });
    response.end(
      JSON.stringify(
        {
          ok: true,
          app: "@tonskills/web",
          manifest: manifest.generatedFile,
        },
        null,
        2,
      ),
    );
    return;
  }

  if (requestUrl.pathname === "/manifest") {
    response.writeHead(200, { "content-type": "application/json; charset=utf-8" });
    response.end(JSON.stringify(manifest, null, 2));
    return;
  }

  if (requestUrl.pathname !== "/") {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  response.end(renderHome());
});

server.listen(port, host, () => {
  console.log(`@tonskills/web listening on http://${host}:${port}`);
});
