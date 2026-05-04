import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Input } from "@/components/ui/Input";
import { LEAD_STATUSES, type LeadStatus } from "../types";
import { cn } from "@/lib/cn";

/**
 * Reads & writes filter state to the URL so views are deep-linkable.
 * Returns the parsed values for consumers (the list page).
 */
export function useLeadFilters() {
  const [params, setParams] = useSearchParams();
  const search = params.get("q") ?? "";
  const statuses = (params.get("status")?.split(",").filter(Boolean) ?? []) as LeadStatus[];

  const setSearch = (value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set("q", value);
    else next.delete("q");
    setParams(next, { replace: true });
  };

  const toggleStatus = (status: LeadStatus) => {
    const next = new URLSearchParams(params);
    const set = new Set(statuses);
    set.has(status) ? set.delete(status) : set.add(status);
    if (set.size) next.set("status", [...set].join(","));
    else next.delete("status");
    setParams(next, { replace: true });
  };

  const clear = () => {
    const next = new URLSearchParams(params);
    next.delete("q");
    next.delete("status");
    setParams(next, { replace: true });
  };

  return { search, statuses, setSearch, toggleStatus, clear };
}

export function LeadFilters() {
  const { search, statuses, setSearch, toggleStatus, clear } = useLeadFilters();

  // Local input to debounce URL writes (keeps typing snappy).
  const [local, setLocal] = useState(search);
  useEffect(() => setLocal(search), [search]);
  useEffect(() => {
    const t = setTimeout(() => {
      if (local !== search) setSearch(local);
    }, 200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [local]);

  const hasFilters = Boolean(search) || statuses.length > 0;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="sm:w-72">
        <label htmlFor="lead-search" className="sr-only">
          Search leads
        </label>
        <Input
          id="lead-search"
          type="search"
          placeholder="Search by name or email…"
          value={local}
          onChange={(e) => setLocal(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {LEAD_STATUSES.map((s) => {
          const active = statuses.includes(s);
          return (
            <button
              key={s}
              type="button"
              onClick={() => toggleStatus(s)}
              aria-pressed={active}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset transition focus-ring",
                active
                  ? "bg-slate-900 text-white ring-slate-900"
                  : "bg-white text-slate-600 ring-slate-300 hover:bg-slate-100"
              )}
            >
              {s}
            </button>
          );
        })}
        {hasFilters && (
          <button
            type="button"
            onClick={clear}
            className="ml-1 text-xs font-medium text-slate-500 underline-offset-2 hover:underline focus-ring rounded"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
