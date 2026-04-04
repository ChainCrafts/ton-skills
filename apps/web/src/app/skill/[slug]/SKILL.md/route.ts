import { readSkillSource } from "@tonskills/content-engine";

export async function GET(
  _request: Request,
  context: { params: { slug: string } },
) {
  const source = await readSkillSource(context.params.slug);
  if (!source) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(source, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
    },
  });
}
