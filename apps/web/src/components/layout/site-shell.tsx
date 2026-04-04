import Link from "next/link";

import type { ReactNode } from "react";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="site-shell">
      <header className="site-header">
        <Link className="brand" href="/">
          <span className="brand-mark">TONSkills</span>
          <span className="brand-name">Human pages, raw skill endpoints</span>
        </Link>
        <nav className="site-nav" aria-label="Primary">
          <Link href="/">Home</Link>
          <Link href="/search">Search</Link>
          <Link href="/skill">Skills</Link>
          <Link href="/glossary">Glossary</Link>
          <Link href="/templates">Templates</Link>
          <Link href="/SKILL.md">Root SKILL.md</Link>
        </nav>
      </header>
      {children}
    </div>
  );
}
