import { cn } from "@/lib/cn";
import type { LeadStatus } from "../types";

const STYLES: Record<LeadStatus, string> = {
  NEW: "bg-slate-100 text-slate-700 ring-slate-200",
  CONTACTED: "bg-blue-50 text-blue-700 ring-blue-200",
  QUALIFIED: "bg-amber-50 text-amber-800 ring-amber-200",
  CONVERTED: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  LOST: "bg-red-50 text-red-700 ring-red-200",
};

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        STYLES[status]
      )}
    >
      {status}
    </span>
  );
}
