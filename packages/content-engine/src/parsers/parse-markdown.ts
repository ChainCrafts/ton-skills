export interface MarkdownHeading {
  depth: number;
  text: string;
  slug: string;
}

export interface ParsedMarkdownDocument {
  source: string;
  plainText: string;
  headings: MarkdownHeading[];
}

function collapseWhitespace(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function stripInlineMarkdown(value: string): string {
  return collapseWhitespace(
    value
      .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/[*_~]+/g, "")
      .replace(/<\/?[^>]+>/g, " ")
      .replace(/\\([\\`*_{}[\]()#+\-.!])/g, "$1"),
  );
}

function slugifyHeading(value: string): string {
  const slug = stripInlineMarkdown(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || "section";
}

function normalizeSource(source: string): string {
  return source
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/g, ""))
    .join("\n")
    .trimEnd();
}

function extractHeadings(source: string): MarkdownHeading[] {
  const headings: MarkdownHeading[] = [];
  const slugCounts = new Map<string, number>();
  const lines = source.split("\n");
  let insideFence = false;

  for (const line of lines) {
    if (line.startsWith("```") || line.startsWith("~~~")) {
      insideFence = !insideFence;
      continue;
    }

    if (insideFence) {
      continue;
    }

    const match = line.match(/^(#{1,6})\s+(.+?)\s*$/);
    if (!match) {
      continue;
    }

    const hashes = match[1];
    const rawText = match[2];
    if (!hashes || !rawText) {
      continue;
    }

    const text = stripInlineMarkdown(rawText);
    const baseSlug = slugifyHeading(rawText);
    const occurrenceCount = slugCounts.get(baseSlug) ?? 0;
    slugCounts.set(baseSlug, occurrenceCount + 1);

    headings.push({
      depth: hashes.length,
      text,
      slug: occurrenceCount === 0 ? baseSlug : `${baseSlug}-${occurrenceCount + 1}`,
    });
  }

  return headings;
}

function extractPlainText(source: string): string {
  const normalizedLines: string[] = [];
  const lines = source.split("\n");
  let insideFence = false;

  for (const line of lines) {
    if (line.startsWith("```") || line.startsWith("~~~")) {
      insideFence = !insideFence;
      continue;
    }

    const withoutLinePrefix = insideFence
      ? line
      : line
          .replace(/^#{1,6}\s+/, "")
          .replace(/^\s*>\s?/, "")
          .replace(/^\s*[-*+]\s+/, "")
          .replace(/^\s*\d+\.\s+/, "");

    const stripped = stripInlineMarkdown(withoutLinePrefix);
    if (stripped.length > 0) {
      normalizedLines.push(stripped);
    }
  }

  return collapseWhitespace(normalizedLines.join(" "));
}

export function parseMarkdown(source: string): ParsedMarkdownDocument {
  const normalizedSource = normalizeSource(source);

  return {
    source: normalizedSource,
    plainText: extractPlainText(normalizedSource),
    headings: extractHeadings(normalizedSource),
  };
}
