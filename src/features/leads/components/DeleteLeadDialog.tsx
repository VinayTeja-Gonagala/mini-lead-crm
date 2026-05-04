import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useDeleteLead } from "../hooks/useLeadQueries";
import type { Lead } from "../types";

interface Props {
  lead: Lead | null;
  onClose: () => void;
  onDeleted?: () => void;
}

export function DeleteLeadDialog({ lead, onClose, onDeleted }: Props) {
  const del = useDeleteLead();
  const toast = useToast();
  const [error, setError] = useState<string | null>(null);

  const onConfirm = () => {
    if (!lead) return;
    setError(null);
    del.mutate(lead.id, {
      onSuccess: () => {
        toast.success(`Deleted ${lead.name}`);
        onDeleted?.();
        onClose();
      },
      onError: (e: any) => {
        const msg = e?.message ?? "Failed to delete lead";
        setError(msg);
        toast.error(msg);
      },
    });
  };

  return (
    <Modal
      open={Boolean(lead)}
      onClose={onClose}
      title="Delete lead"
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={del.isPending}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={del.isPending}>
            Delete
          </Button>
        </>
      }
    >
      <p className="text-sm text-slate-600">
        Are you sure you want to delete{" "}
        <span className="font-medium text-slate-900">{lead?.name}</span>? This
        action cannot be undone.
      </p>
      {error && (
        <p className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </p>
      )}
    </Modal>
  );
}
