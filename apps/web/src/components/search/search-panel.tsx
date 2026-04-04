"use client";

import Link from "next/link";
import {
  usePathname,
  useRouter,
  useSearchParams,
  type ReadonlyURLSearchParams,
} from "next/navigation";

import {
  getSearchKindLabel,
  querySearchIndex,
  type SearchIndex,
  type SearchResult,
} from "@tonskills/search";
import { startTransition, useDeferredValue, useState } from "react";

function buildSearchHref(
  pathname: string,
  searchParams: ReadonlyURLSearchParams,
  query: string,
): string {
  const params = new URLSearchParams(searchParams.toString());
  if (query.trim().length === 0) {
    params.delete("q");
  } else {
    params.set("q", query);
  }

  const serialized = params.toString();
  return serialized.length > 0 ? `${pathname}?${serialized}` : pathname;
}

function SearchResultCard({ result }: { result: SearchResult }) {
  return (
    <article className="search-result-card">
      <div className="search-result-meta">
        <span className="pill">{getSearchKindLabel(result.document.kind)}</span>
        <span className="search-match-kind">{result.matchKind}</span>
      </div>
      <h2>
        <Link href={result.document.route}>{result.document.title}</Link>
      </h2>
      <p className="muted">{result.excerpt}</p>
      <div className="search-result-footer">
        <code>{result.document.route}</code>
        <div className="pill-row">
          {result.document.tags.map((tag) => (
            <span className="pill" key={`${result.document.slug}-${tag}`}>
              {tag}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

export function SearchPanel({
  initialQuery,
  searchIndex,
}: {
  initialQuery: string;
  searchIndex: SearchIndex;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(initialQuery);
  const deferredQuery = useDeferredValue(query);
  const results =
    deferredQuery.trim().length > 0 ? querySearchIndex(searchIndex, deferredQuery) : [];

  return (
    <section className="search-panel">
      <div className="search-box-row">
        <label className="search-label" htmlFor="site-search">
          Search the shipped corpus
        </label>
        <input
          autoComplete="off"
          className="search-input"
          id="site-search"
          name="q"
          onChange={(event) => {
            const nextQuery = event.target.value;
            setQuery(nextQuery);
            startTransition(() => {
              router.replace(buildSearchHref(pathname, searchParams, nextQuery), { scroll: false });
            });
          }}
          placeholder="Search skills, recipes, glossary terms, and compare pages"
          type="search"
          value={query}
        />
        <p className="muted">
          Static lexical search only. Titles, slugs, tags, summaries, and page text are all local.
        </p>
      </div>

      {query.trim().length === 0 ? (
        <div className="search-empty-state">
          <strong>Start with a concrete TON task or concept.</strong>
          <p className="muted">
            Queries like <code>ton-connect</code>, <code>wallet</code>, <code>payments</code>,{" "}
            <code>lite client</code>, or <code>api provider</code> should land on the right page
            without a backend.
          </p>
        </div>
      ) : (
        <div className="search-results">
          <div className="search-results-heading">
            <strong>
              {results.length} result{results.length === 1 ? "" : "s"}
            </strong>
            <span className="muted">for "{query.trim()}"</span>
          </div>
          {results.length > 0 ? (
            results.map((result) => <SearchResultCard key={result.document.ref} result={result} />)
          ) : (
            <div className="search-empty-state">
              <strong>No results for this query.</strong>
              <p className="muted">
                Try a slug, title word, tag, or a distinctive phrase from the content summary.
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
