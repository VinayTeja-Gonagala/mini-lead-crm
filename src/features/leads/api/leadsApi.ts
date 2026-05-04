import { http } from "@/lib/http";
import type { Lead, LeadCreateInput, LeadUpdateInput } from "../types";

const RESOURCE = "/leads";

export const leadsApi = {
  list: () => http.get<Lead[]>(RESOURCE),

  get: (id: string) => http.get<Lead>(`${RESOURCE}/${id}`),

  create: (input: LeadCreateInput) => {
    const now = new Date().toISOString();
    return http.post<Lead>(RESOURCE, {
      ...input,
      status: "NEW",
      created_at: now,
      updated_at: now,
    });
  },

  update: (id: string, patch: LeadUpdateInput) =>
    http.patch<Lead>(`${RESOURCE}/${id}`, {
      ...patch,
      updated_at: new Date().toISOString(),
    }),

  remove: (id: string) => http.delete<unknown>(`${RESOURCE}/${id}`),
};
