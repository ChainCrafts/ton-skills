import type { ReactNode } from "react";

export function PlaceholderPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <main className="page-stack">
      <section className="hero">
        <span className="eyebrow">Out of scope</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </section>
      <section className="placeholder-card">
        <h2>Current status</h2>
        <p className="muted">
          This surface is intentionally not part of the shipped skill-pages phase. The route
          exists so the App Router can build cleanly while the product focuses on core skill pages
          and raw `SKILL.md` endpoints first.
        </p>
        {children}
      </section>
    </main>
  );
}
