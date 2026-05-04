import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { LeadStatusBadge } from "./LeadStatusBadge";
import { formatRelative, formatDateTime } from "../utils/format";
import type { Lead } from "../types";

interface Props {
  leads: Lead[];
  onDelete: (lead: Lead) => void;
}

export function LeadTable({ leads, onDelete }: Props) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <Th>Name</Th>
              <Th>Email</Th>
              <Th>Status</Th>
              <Th>Source</Th>
              <Th>Updated</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leads.map((lead) => (
              <tr key={lead.id} className="hover:bg-slate-50/60">
                <td className="px-4 py-3 font-medium text-slate-900">
                  <Link
                    to={`/leads/${lead.id}`}
                    className="rounded hover:underline focus-ring"
                  >
                    {lead.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-600">
                  <a
                    href={`mailto:${lead.email}`}
                    className="rounded hover:underline focus-ring"
                  >
                    {lead.email}
                  </a>
                </td>
                <td className="px-4 py-3">
                  <LeadStatusBadge status={lead.status} />
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {lead.source ?? <span className="text-slate-400">—</span>}
                </td>
                <td
                  className="px-4 py-3 text-slate-500"
                  title={formatDateTime(lead.updated_at)}
                >
                  {formatRelative(lead.updated_at)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <RowLink to={`/leads/${lead.id}`} label={`View ${lead.name}`}>
                      View
                    </RowLink>
                    <RowLink
                      to={`/leads/${lead.id}/edit`}
                      label={`Edit ${lead.name}`}
                    >
                      Edit
                    </RowLink>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onDelete(lead)}
                      aria-label={`Delete ${lead.name}`}
                      className="text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Th({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <th scope="col" className={`px-4 py-3 font-medium ${className}`}>
      {children}
    </th>
  );
}

function RowLink({
  to,
  label,
  children,
}: {
  to: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      aria-label={label}
      className="inline-flex h-8 items-center rounded-md px-3 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-ring"
    >
      {children}
    </Link>
  );
}
