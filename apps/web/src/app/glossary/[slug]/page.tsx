import { notFound } from "next/navigation";

import type { Metadata } from "next";

import { MarkdownProse } from "@/components/mdx/markdown-prose";
import { getGlossaryEntries, getGlossaryEntry } from "@/lib/content";

export const dynamicParams = false;

export async function generateStaticParams() {
  const glossaryEntries = await getGlossaryEntries();
  return glossaryEntries.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const entry = await getGlossaryEntry(params.slug);
  return {
    title: entry ? `${entry.term} | TONSkills` : "Glossary entry not found | TONSkills",
    description: entry?.summary,
  };
}

export default async function GlossaryDetailPage({ params }: { params: { slug: string } }) {
  const entry = await getGlossaryEntry(params.slug);
  if (!entry) {
    notFound();
  }

  return (
    <main className="page-stack">
      <section className="hero">
        <span className="eyebrow">Glossary</span>
        <h1>{entry.term}</h1>
        <p>{entry.summary}</p>
      </section>
      <section className="skill-layout">
        <MarkdownProse source={entry.body.source} />
        <aside className="meta-grid">
          <section className="meta-card">
            <h2>Entry metadata</h2>
            <div className="meta-list">
              <div>
                <strong>Aliases</strong>
                <div className="inline-list">
                  {entry.aliases.length > 0 ? (
                    entry.aliases.map((alias) => <span className="pill" key={alias}>{alias}</span>)
                  ) : (
                    <span className="muted">None</span>
                  )}
                </div>
              </div>
              <div>
                <strong>Tags</strong>
                <div className="inline-list">
                  {entry.tags.length > 0 ? (
                    entry.tags.map((tag) => <span className="pill" key={tag}>{tag}</span>)
                  ) : (
                    <span className="muted">None</span>
                  )}
                </div>
              </div>
            </div>
          </section>
        </aside>
      </section>
    </main>
  );
}
