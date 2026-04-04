import type { Metadata } from "next";

import { SearchPanel } from "@/components/search/search-panel";
import { getSearchIndex } from "@/lib/search";

export const metadata: Metadata = {
  title: "Search | TONSkills",
  description: "Static lexical search across TONSkills content.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string | string[] };
}) {
  const searchIndex = await getSearchIndex();
  const initialQuery = typeof searchParams.q === "string" ? searchParams.q : "";

  return (
    <main className="page-stack">
      <section className="hero">
        <span className="eyebrow">Discovery</span>
        <h1>Search the shipped TON corpus without a backend.</h1>
        <p>
          This page uses a prebuilt lexical index generated from skills, recipes, checklists,
          compare pages, and glossary entries. Exact slug, title, tag, and alias matches are ranked
          first.
        </p>
      </section>
      <SearchPanel initialQuery={initialQuery} searchIndex={searchIndex} />
    </main>
  );
}
