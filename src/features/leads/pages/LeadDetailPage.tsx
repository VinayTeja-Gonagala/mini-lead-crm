import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { LeadStatusBadge } from "../components/LeadStatusBadge";
import { StatusActions } from "../components/StatusActions";
import { DeleteLeadDialog } from "../components/DeleteLeadDialog";
import { useLead } from "../hooks/useLeadQueries";
import { formatDateTime } from "../utils/format";
import { useState } from "react";
import type { Lead } from "../types";

export function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError, error } = useLead(id);
  const navigate = useNavigate();
  const [toDelete, setToDelete] = useState<Lead | null>(null);

  if (isLoading) {
    return (
      <div role="status" className="rounded-xl border border-slate-200 bg-white p-8">
        <div className="h-5 w-40 animate-pulse rounded bg-slate-200" />
        <div className="mt-4 h-4 w-72 animate-pulse rounded bg-slate-200" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-6">
        <h2 className="text-sm font-semibold text-red-800">Lead not found</h2>
        <p className="mt-1 text-sm text-red-700">
          {(error as Error)?.message ?? "We couldn't load this lead."}
        </p>
        <Link
          to="/leads"
          className="mt-3 inline-block text-sm font-medium text-red-800 underline"
        >
          Back to leads
        </Link>
      </div>
    );
  }

  return (
    <article className="space-y-6">
      <nav className="text-sm text-slate-500">
        <Link to="/leads" className="hover:underline focus-ring rounded">
          ← Leads
        </Link>
      </nav>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold text-slate-900">{data.name}</h1>
            <LeadStatusBadge status={data.status} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            <a className="hover:underline" href={`mailto:${data.email}`}>
              {data.email}
            </a>
            {data.phone && <> · {data.phone}</>}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/leads/${data.id}/edit`}
            className="inline-flex h-10 items-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-ring"
          >
            Edit
          </Link>
          <Button variant="danger" onClick={() => setToDelete(data)}>
            Delete
          </Button>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        <Field label="Source">{data.source ?? "—"}</Field>
        <Field label="Phone">{data.phone ?? "—"}</Field>
        <Field label="Created">{formatDateTime(data.created_at)}</Field>
        <Field label="Last updated">{formatDateTime(data.updated_at)}</Field>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">Move to next status</h2>
        <p className="mt-1 text-xs text-slate-500">
          Only valid transitions are shown. Terminal states cannot be changed.
        </p>
        <div className="mt-3">
          <StatusActions lead={data} />
        </div>
      </section>

      <DeleteLeadDialog
        lead={toDelete}
        onClose={() => setToDelete(null)}
        onDeleted={() => navigate("/leads")}
      />
    </article>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <dt className="text-xs uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-1 text-sm text-slate-900">{children}</dd>
    </div>
  );
}
