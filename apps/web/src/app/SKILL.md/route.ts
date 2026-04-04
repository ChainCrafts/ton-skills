import { readRootDocumentSource } from "@tonskills/content-engine";

export async function GET() {
  const source = await readRootDocumentSource("SKILL.md");
  if (!source) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(source, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
    },
  });
}
