"use client";

import { useId, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/layout/empty-state";
import { SectionHeading } from "@/components/layout/section-heading";
import { glossaryEntries, glossaryIntro, resourcesSection } from "@/data/resources";

function matches(query: string, term: string, definition: string, modules: readonly string[]) {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return true;
  }

  return (
    term.toLowerCase().includes(needle) ||
    definition.toLowerCase().includes(needle) ||
    modules.some((moduleName) => moduleName.toLowerCase().includes(needle))
  );
}

export function GlossaryList() {
  const section = resourcesSection.glossary;
  const searchId = useId();
  const [query, setQuery] = useState("");
  const visible = useMemo(
    () =>
      glossaryEntries.filter((entry) => matches(query, entry.term, entry.definition, entry.modules)),
    [query],
  );
  const countText =
    query.trim().length === 0
      ? `${glossaryEntries.length} terms`
      : `${visible.length} of ${glossaryEntries.length} terms`;

  return (
    <section
      id={section.id}
      tabIndex={-1}
      aria-labelledby={`${section.id}-heading`}
      className="scroll-mt-24 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      <SectionHeading id={`${section.id}-heading`} title={section.label} description={glossaryIntro} />
      <div className="mt-5">
        <label htmlFor={searchId} className="text-sm font-medium">
          Search the glossary
        </label>
        <div className="relative mt-2">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id={searchId}
            type="search"
            value={query}
            placeholder="Try phishing, BVN, or password"
            autoComplete="off"
            aria-controls="glossary-entries"
            className="pr-12 pl-10 [&::-webkit-search-cancel-button]:hidden"
            onChange={(event) => {
              setQuery(event.target.value);
            }}
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              className="absolute top-1/2 right-0 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-xl text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-neutral-200"
              onClick={() => {
                setQuery("");
              }}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
        <p role="status" className="mt-2 text-sm text-muted-foreground">
          {countText}
        </p>
      </div>
      {visible.length === 0 ? (
        <EmptyState
          className="mt-5"
          icon={<Search className="size-5" aria-hidden="true" />}
          title="No matching terms"
          description="Try a different word, or clear the search to see the full glossary."
        />
      ) : (
        <dl id="glossary-entries" className="mt-5 flex flex-col gap-3">
          {visible.map((entry) => (
            <div key={entry.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
              <dt className="font-heading text-lg font-semibold tracking-tight">{entry.term}</dt>
              <dd className="mt-2 text-base leading-7 text-muted-foreground">
                {entry.definition}
                <p className="mt-3 text-sm font-medium text-foreground">Used in</p>
                <ul className="mt-2 flex list-none flex-wrap gap-1.5">
                  {entry.modules.map((moduleName) => (
                    <li key={moduleName}>
                      <Badge variant="secondary">{moduleName}</Badge>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
