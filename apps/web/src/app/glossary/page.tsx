import Link from "next/link";

import { getGlossaryEntries } from "@/lib/content";

export const metadata = {
  title: "Glossary | TONSkills",
  description: "TON terms referenced by the shipped skills.",
};

export default async function GlossaryIndexPage() {
  const glossaryEntries = await getGlossaryEntries();

  return (
    <main className="page-stack">
      <section className="hero">
        <span className="eyebrow">Glossary</span>
        <h1>Supporting terminology for the shipped skills</h1>
        <p>
          The glossary remains lightweight in this phase, but the entries referenced from skill
          pages resolve to real routes so related links stay intact.
        </p>
      </section>
      <section className="glossary-grid">
        {glossaryEntries.map((entry) => (
          <article className="glossary-card" key={entry.slug}>
            <h2>
              <Link href={entry.route}>{entry.term}</Link>
            </h2>
            <p className="muted">{entry.summary}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
