import type { Metadata } from "next";

import type { ReactNode } from "react";

import { SiteShell } from "@/components/layout/site-shell";

import "./globals.css";

export const metadata: Metadata = {
  title: "TONSkills",
  description: "Human-readable skill pages and raw SKILL.md endpoints for TON builders and agents.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
