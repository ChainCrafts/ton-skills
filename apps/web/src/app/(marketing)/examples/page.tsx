import Link from "next/link";

import { formatTemplateLabel, getExampleReferences } from "@/lib/content";

export const metadata = {
  title: "Examples | TONSkills",
  description: "Proof fixtures that keep the first shared TON helper package honest.",
};

export default async function ExamplesPage() {
  const examples = await getExampleReferences();

  return (
    <main className="page-stack">
      <section className="hero">
        <span className="eyebrow">Proof fixtures</span>
        <h1>One minimal example, only where it proves reuse</h1>
        <p>
          The example surface stays narrow. `minimal-ton-connect` exists to prove that the shared
          TON helpers are not secretly starter-specific.
        </p>
      </section>

      <section className="template-grid">
        {examples.map((example) => (
          <article className="template-card" id={example.slug} key={example.slug}>
            <h2>{example.label}</h2>
            <p className="muted">{example.summary}</p>
            <div className="meta-list">
              <div>
                <strong>Repo path</strong>
                <span className="muted">{example.repoPath}</span>
              </div>
              <div>
                <strong>Key command</strong>
                <div className="inline-list">
                  {example.keyCommands.map((command) => (
                    <code key={command}>{command}</code>
                  ))}
                </div>
              </div>
              <div>
                <strong>Related starter</strong>
                <div className="inline-list">
                  {example.templateSlug ? (
                    <Link href={`/templates#${example.templateSlug}`}>
                      {formatTemplateLabel(example.templateSlug)}
                    </Link>
                  ) : (
                    <span className="muted">Standalone fixture</span>
                  )}
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
