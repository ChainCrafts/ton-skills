import { renderMarkdownToHtml } from "@/lib/markdown";

export function MarkdownProse({ source }: { source: string }) {
  return (
    <article
      className="panel markdown-prose"
      dangerouslySetInnerHTML={{ __html: renderMarkdownToHtml(source) }}
    />
  );
}
