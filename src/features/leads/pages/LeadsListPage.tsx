import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { useLeads } from "../hooks/useLeadQueries";
import { LeadFilters, useLeadFilters } from "../components/LeadFilters";
import { LeadTable } from "../components/LeadTable";
import { DeleteLeadDialog } from "../components/DeleteLeadDialog";
import type { Lead } from "../types";

export function LeadsListPage() {
  const { data, isLoading, isError, error, refetch, isFetching } = useLeads();
  const { search, statuses } = useLeadFilters();
  const [toDelete, setToDelete] = useState<Lead | null>(null);

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    return data.filter((l) => {
      if (statuses.length && !statuses.includes(l.status)) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) || l.email.toLowerCase().includes(q)
      );
    });
  }, [data, search, statuses]);

  return (
    <section className="space-y-5">
      <header className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Leads
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Browse, search, and progress leads through the pipeline.
          </p>
        </div>
        <Link
          to="/leads/new"
          className="inline-flex h-10 items-center rounded-md bg-brand-600 px-4 text-sm font-medium text-white shadow-sm hover:bg-brand-700 focus-ring"
        >
          + New lead
        </Link>
      </header>

      <LeadFilters />

      {isLoading ? (
        <ListSkeleton />
      ) : isError ? (
        <ErrorState
          message={(error as Error)?.message ?? "Something went wrong"}
          onRetry={() => refetch()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState hasFilters={Boolean(search) || statuses.length > 0} />
      ) : (
        <>
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing <strong className="text-slate-700">{filtered.length}</strong> of{" "}
              {data?.length ?? 0} leads
            </span>
            {isFetching && <span aria-live="polite">Refreshing…</span>}
          </div>
          <LeadTable leads={filtered} onDelete={setToDelete} />
        </>
      )}

      <DeleteLeadDialog lead={toDelete} onClose={() => setToDelete(null)} />
    </section>
  );
}

function ListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading leads"
      className="overflow-hidden rounded-xl border border-slate-200 bg-white"
    >
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 border-b border-slate-100 px-4 py-4 last:border-0"
        >
          <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-56 animate-pulse rounded bg-slate-200" />
          <div className="ml-auto h-5 w-20 animate-pulse rounded-full bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <h3 className="text-sm font-semibold text-slate-900">
        {hasFilters ? "No leads match your filters" : "No leads yet"}
      </h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
        {hasFilters
          ? "Try clearing filters or adjusting your search."
          : "Create your first lead to start tracking your pipeline."}
      </p>
      {!hasFilters && (
        <Link
          to="/leads/new"
          className="mt-4 inline-flex h-10 items-center rounded-md bg-brand-600 px-4 text-sm font-medium text-white shadow-sm hover:bg-brand-700 focus-ring"
        >
          + New lead
        </Link>
      )}
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 px-6 py-8 text-center"
    >
      <h3 className="text-sm font-semibold text-red-800">Couldn't load leads</h3>
      <p className="mt-1 text-sm text-red-700">{message}</p>
      <Button variant="secondary" className="mt-4" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
