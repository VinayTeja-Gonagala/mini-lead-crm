import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useUpdateLead } from "../hooks/useLeadQueries";
import { getValidTransitions, isTerminal } from "../utils/statusTransitions";
import type { Lead, LeadStatus } from "../types";
import { cn } from "@/lib/cn";

interface Props {
  lead: Lead;
  /** When true, render compact buttons (used inside a row). */
  compact?: boolean;
}

/**
 * Renders ONLY valid next-status actions. Terminal leads show a locked label.
 * UI is the enforcement layer — invalid transitions are not rendered at all.
 */
export function StatusActions({ lead, compact }: Props) {
  const transitions = getValidTransitions(lead.status);
  const update = useUpdateLead();
  const toast = useToast();
  const [pending, setPending] = useState<LeadStatus | null>(null);

  if (isTerminal(lead.status)) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 text-xs text-slate-500",
          compact ? "" : "rounded-md bg-slate-100 px-2 py-1"
        )}
        title="This lead has reached a terminal state and can no longer change."
      >
        <LockIcon /> Locked
      </span>
    );
  }

  const onClick = (next: LeadStatus) => {
    setPending(next);
    update.mutate(
      { id: lead.id, patch: { status: next } },
      {
        onSuccess: () => toast.success(`Marked as ${next}`),
        onError: (e: any) =>
          toast.error(e?.message ?? "Failed to update status"),
        onSettled: () => setPending(null),
      }
    );
  };

  return (
    <div className={cn("flex flex-wrap gap-1.5", compact && "justify-end")}>
      {transitions.map((next) => (
        <Button
          key={next}
          size="sm"
          variant={next === "LOST" ? "secondary" : "primary"}
          loading={pending === next && update.isPending}
          disabled={update.isPending}
          onClick={() => onClick(next)}
        >
          → {next}
        </Button>
      ))}
    </div>
  );
}

function LockIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="4" y="11" width="16" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}
