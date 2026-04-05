import Link from "next/link";

import { SkillCard } from "@/components/skill/skill-card";
import {
  getChecklists,
  getCompareEntries,
  getGlossaryEntries,
  getRecipes,
  getSkills,
} from "@/lib/content";

export default async function HomePage() {
  const [skills, recipes, checklists, compareEntries, glossaryEntries] = await Promise.all([
    getSkills(),
    getRecipes(),
    getChecklists(),
    getCompareEntries(),
    getGlossaryEntries(),
  ]);

  return (
    <main className="page-stack">
      <section className="hero">
        <span className="eyebrow">Launch surface</span>
        <h1>Skills, recipes, checklists, comparisons, and glossary context for shipping on TON.</h1>
        <p>
          TONSkills now ships a connected launch slice instead of isolated skill stubs. Every
          core topic links outward into procedural recipes, production checklists, confusion-reducing
          compare pages, and the glossary terms those pages rely on.
        </p>
        <div className="hero-actions">
          <Link className="button-link" href="/search">
            Search content
          </Link>
          <Link className="button-link" href="/skill">
            Browse skill pages
          </Link>
          <Link className="button-link-secondary" href="/glossary">
            Browse glossary
          </Link>
        </div>
      </section>

      <section className="panel">
        <h2 className="section-heading">Learning paths</h2>
        <div className="section-grid">
          <div className="meta-card">
            <strong>Start here</strong>
            <p className="muted">
              Understand the actor model. Start with <Link href="/skill/wallets">Wallets</Link> and <Link href="/skill/messages">Messages</Link>.
            </p>
          </div>
          <div className="meta-card">
            <strong>App Integration</strong>
            <p className="muted">
              Build frontends. Explore <Link href="/skill/telegram-mini-apps">Telegram Mini Apps</Link> and <Link href="/skill/ton-connect">TON Connect</Link>.
            </p>
          </div>
          <div className="meta-card">
            <strong>Value & Tokens</strong>
            <p className="muted">
              Move value safely. Read about <Link href="/skill/payments">Payments</Link> and <Link href="/skill/jettons">Jettons</Link>.
            </p>
          </div>
          <div className="meta-card">
            <strong>On-chain Logic</strong>
            <p className="muted">
              Write and inspect actors. Start with <Link href="/skill/contracts">Contracts</Link> and <Link href="/skill/security">Security</Link>.
            </p>
          </div>
        </div>
      </section>

      <section className="panel">
        <h2 className="section-heading">Surface contract</h2>
        <div className="section-grid">
          <div className="meta-card">
            <strong>Human route</strong>
            <p className="muted">
              `/skill/&lt;slug&gt;` renders the explanatory `index.mdx` content with metadata,
              prerequisites, related links, templates, and checklist context.
            </p>
          </div>
          <div className="meta-card">
            <strong>Machine route</strong>
            <p className="muted">
              `/skill/&lt;slug&gt;/SKILL.md` returns the exact raw markdown source from
              `content/skills/&lt;slug&gt;/SKILL.md`.
            </p>
          </div>
          <div className="meta-card">
            <strong>Root route</strong>
            <p className="muted">
              `/SKILL.md` exposes the root routing contract from `content/root/SKILL.md`.
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="section-heading">Authored skills</h2>
        <div className="skill-grid">
          {skills.map((skill) => (
            <SkillCard key={skill.slug} skill={skill} />
          ))}
        </div>
      </section>

      <section className="panel">
        <h2 className="section-heading">Recipes</h2>
        <div className="glossary-grid">
          {recipes.map((recipe) => (
            <article className="glossary-card" key={recipe.slug}>
              <h2>
                <Link href={recipe.route}>{recipe.title}</Link>
              </h2>
              <p className="muted">{recipe.summary}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2 className="section-heading">Checklists</h2>
        <div className="glossary-grid">
          {checklists.map((checklist) => (
            <article className="glossary-card" key={checklist.slug}>
              <h2>
                <Link href={checklist.route}>{checklist.title}</Link>
              </h2>
              <p className="muted">{checklist.summary}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2 className="section-heading">Compare</h2>
        <div className="glossary-grid">
          {compareEntries.map((entry) => (
            <article className="glossary-card" key={entry.slug}>
              <h2>
                <Link href={entry.route}>{entry.title}</Link>
              </h2>
              <p className="muted">{entry.summary}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2 className="section-heading">Glossary</h2>
        <div className="glossary-grid">
          {glossaryEntries.map((entry) => (
            <article className="glossary-card" key={entry.slug}>
              <h2>
                <Link href={entry.route}>{entry.term}</Link>
              </h2>
              <p className="muted">{entry.summary}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
