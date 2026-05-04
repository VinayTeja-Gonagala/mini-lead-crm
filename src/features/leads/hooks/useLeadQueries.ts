import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { leadsApi } from "../api/leadsApi";
import type { Lead, LeadCreateInput, LeadUpdateInput } from "../types";

export const leadKeys = {
  all: ["leads"] as const,
  list: () => [...leadKeys.all, "list"] as const,
  detail: (id: string) => [...leadKeys.all, "detail", id] as const,
};

export function useLeads() {
  return useQuery({
    queryKey: leadKeys.list(),
    queryFn: leadsApi.list,
  });
}

export function useLead(id: string | undefined) {
  return useQuery({
    queryKey: id ? leadKeys.detail(id) : leadKeys.detail("__missing__"),
    queryFn: () => leadsApi.get(id as string),
    enabled: Boolean(id),
  });
}

export function useCreateLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: LeadCreateInput) => leadsApi.create(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: leadKeys.list() });
    },
  });
}

export function useUpdateLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: LeadUpdateInput }) =>
      leadsApi.update(id, patch),
    onSuccess: (updated) => {
      qc.setQueryData<Lead>(leadKeys.detail(updated.id), updated);
      qc.invalidateQueries({ queryKey: leadKeys.list() });
    },
  });
}

/**
 * Optimistic delete: removes the lead from the cached list immediately, then
 * rolls back if the request fails.
 */
export function useDeleteLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => leadsApi.remove(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: leadKeys.list() });
      const previous = qc.getQueryData<Lead[]>(leadKeys.list());
      if (previous) {
        qc.setQueryData<Lead[]>(
          leadKeys.list(),
          previous.filter((l) => l.id !== id)
        );
      }
      return { previous };
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.previous) qc.setQueryData(leadKeys.list(), ctx.previous);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: leadKeys.list() });
    },
  });
}
