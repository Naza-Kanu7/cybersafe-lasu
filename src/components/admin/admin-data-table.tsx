"use client";

import { useId, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Search, X } from "lucide-react";
import { adminCopy } from "@/data/admin";
import { EmptyState } from "@/components/layout/empty-state";
import { cn } from "@/lib/utils";

export type AdminTableColumn<Row> = {
  id: string;
  header: string;
  sortValue?: (row: Row) => string | number;
  cell: (row: Row) => ReactNode;
  /** Marks the cell as the row header. */
  rowHeader?: boolean;
  className?: string;
};

type AdminDataTableProps<Row> = {
  rows: readonly Row[];
  columns: readonly AdminTableColumn<Row>[];
  rowKey: (row: Row) => string;
  caption: string;
  searchText: (row: Row) => string;
  emptyTitle: string;
  emptyDescription: string;
  emptyIcon?: ReactNode;
  minWidthClassName?: string;
  /** Full list size before a screen filter, used in the "Showing n of m" line. */
  totalCount?: number;
};

type SortState = {
  id: string;
  direction: "asc" | "desc";
};

function compareValues(left: string | number, right: string | number): number {
  if (typeof left === "number" && typeof right === "number") {
    return left - right;
  }

  return String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: "base" });
}

export function AdminDataTable<Row>({
  rows,
  columns,
  rowKey,
  caption,
  searchText,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  minWidthClassName = "min-w-[40rem]",
  totalCount,
}: AdminDataTableProps<Row>) {
  const searchId = useId();
  const tableId = useId();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortState | null>(null);

  if (rows.length === 0) {
    return <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyDescription} />;
  }

  const needle = query.trim().toLowerCase();
  const matched = needle
    ? rows.filter((row) => searchText(row).toLowerCase().includes(needle))
    : rows;
  const sortValue = columns.find((column) => column.id === sort?.id)?.sortValue;
  const sorted =
    sort && sortValue
      ? [...matched].sort((left, right) => {
          const result = compareValues(sortValue(left), sortValue(right));
          return sort.direction === "asc" ? result : -result;
        })
      : matched;
  const universe = totalCount ?? rows.length;
  const summary =
    needle || universe !== rows.length ? `Showing ${sorted.length} of ${universe}` : null;

  function toggleSort(id: string) {
    setSort((current) => {
      if (!current || current.id !== id) {
        return { id, direction: "asc" };
      }
      if (current.direction === "asc") {
        return { id, direction: "desc" };
      }
      return null;
    });
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <label htmlFor={searchId} className="sr-only">
            {adminCopy.searchLabel}
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id={searchId}
            type="text"
            value={query}
            autoComplete="off"
            placeholder={adminCopy.searchPlaceholder}
            aria-controls={sorted.length > 0 ? tableId : undefined}
            className="h-11 w-full rounded-xl border border-input bg-card pr-12 pl-10 text-base text-foreground shadow-xs outline-none transition-[border-color,box-shadow] hover:border-primary/40 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/20"
            onChange={(event) => setQuery(event.target.value)}
          />
          {query ? (
            <button
              type="button"
              className="absolute top-1/2 right-0 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-xl text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-neutral-200"
              aria-label={adminCopy.clearSearch}
              onClick={() => setQuery("")}
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          ) : null}
        </div>
        {summary ? (
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {summary}
          </p>
        ) : null}
      </div>
      {sorted.length === 0 ? (
        <EmptyState
          className="m-4"
          icon={emptyIcon}
          title={adminCopy.searchEmptyTitle}
          description={adminCopy.searchEmpty}
        />
      ) : (
        <div className="overflow-x-auto">
          <p className="px-4 pt-4 text-sm text-muted-foreground md:sr-only">{adminCopy.scrollHint}</p>
          <table id={tableId} className={cn("w-full border-collapse text-left text-sm", minWidthClassName)}>
            <caption className="sr-only">{caption}</caption>
            <thead>
              <tr className="border-b border-border bg-neutral-50">
                {columns.map((column) => {
                  const active = sort?.id === column.id;
                  const ariaSort = column.sortValue
                    ? active
                      ? sort.direction === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                    : undefined;
                  return (
                    <th
                      key={column.id}
                      scope="col"
                      aria-sort={ariaSort}
                      className="px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground"
                    >
                      {column.sortValue ? (
                        <button
                          type="button"
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 font-semibold outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-neutral-200"
                          aria-label={`${adminCopy.sortBy} ${column.header}`}
                          onClick={() => toggleSort(column.id)}
                        >
                          {column.header}
                          {active ? (
                            sort.direction === "asc" ? (
                              <ArrowUp aria-hidden="true" className="size-3.5" />
                            ) : (
                              <ArrowDown aria-hidden="true" className="size-3.5" />
                            )
                          ) : (
                            <ArrowUpDown aria-hidden="true" className="size-3.5" />
                          )}
                        </button>
                      ) : (
                        column.header
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {sorted.map((row) => (
                <tr key={rowKey(row)} className="border-b border-border last:border-b-0 hover:bg-lasu-blue-50/50">
                  {columns.map((column) => {
                    const Tag = column.rowHeader ? "th" : "td";
                    return (
                      <Tag
                        key={column.id}
                        scope={column.rowHeader ? "row" : undefined}
                        className={cn(
                          "px-4 py-3 align-top",
                          column.rowHeader ? "text-left font-normal" : undefined,
                          column.className,
                        )}
                      >
                        {column.cell(row)}
                      </Tag>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
