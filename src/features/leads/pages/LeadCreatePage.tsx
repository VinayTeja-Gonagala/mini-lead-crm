import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LeadForm } from "../components/LeadForm";
import { useCreateLead } from "../hooks/useLeadQueries";
import { useToast } from "@/components/ui/Toast";
import type { LeadCreateInput } from "../types";

export function LeadCreatePage() {
  const navigate = useNavigate();
  const create = useCreateLead();
  const toast = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const onSubmit = (values: LeadCreateInput) => {
    setServerError(null);
    create.mutate(values, {
      onSuccess: (lead) => {
        toast.success("Lead created");
        navigate(`/leads/${lead.id}`);
      },
      onError: (e: any) => setServerError(e?.message ?? "Failed to create lead"),
    });
  };

  return (
    <section className="mx-auto max-w-xl space-y-5">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">New lead</h1>
        <p className="mt-1 text-sm text-slate-500">
          A new lead starts in <span className="font-medium">NEW</span> status.
        </p>
      </header>
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <LeadForm
          submitLabel="Create lead"
          submitting={create.isPending}
          serverError={serverError}
          onSubmit={onSubmit}
          onCancel={() => navigate("/leads")}
        />
      </div>
    </section>
  );
}
