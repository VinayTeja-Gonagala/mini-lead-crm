import { useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { LeadForm } from "../components/LeadForm";
import { useLead, useUpdateLead } from "../hooks/useLeadQueries";
import { useToast } from "@/components/ui/Toast";
import type { LeadCreateInput } from "../types";

export function LeadEditPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError, error } = useLead(id);
  const update = useUpdateLead();
  const navigate = useNavigate();
  const toast = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div role="status" className="rounded-xl border border-slate-200 bg-white p-8">
        <div className="h-5 w-40 animate-pulse rounded bg-slate-200" />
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
        <Link to="/leads" className="mt-3 inline-block text-sm font-medium text-red-800 underline">
          Back to leads
        </Link>
      </div>
    );
  }

  const onSubmit = (values: LeadCreateInput) => {
    setServerError(null);
    update.mutate(
      { id: data.id, patch: values },
      {
        onSuccess: () => {
          toast.success("Lead updated");
          navigate(`/leads/${data.id}`);
        },
        onError: (e: any) => setServerError(e?.message ?? "Failed to update lead"),
      }
    );
  };

  return (
    <section className="mx-auto max-w-xl space-y-5">
      <nav className="text-sm text-slate-500">
        <Link to={`/leads/${data.id}`} className="hover:underline focus-ring rounded">
          ← {data.name}
        </Link>
      </nav>
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">Edit lead</h1>
        <p className="mt-1 text-sm text-slate-500">
          Status is changed from the lead detail page.
        </p>
      </header>
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <LeadForm
          initial={data}
          submitLabel="Save changes"
          submitting={update.isPending}
          serverError={serverError}
          onSubmit={onSubmit}
          onCancel={() => navigate(`/leads/${data.id}`)}
        />
      </div>
    </section>
  );
}
