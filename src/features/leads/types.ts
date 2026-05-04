export const LEAD_STATUSES = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "CONVERTED",
  "LOST",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  status: LeadStatus;
  source?: string;
  created_at: string;
  updated_at: string;
}

export type LeadCreateInput = {
  name: string;
  email: string;
  phone?: string;
  source?: string;
};

export type LeadUpdateInput = Partial<LeadCreateInput> & {
  status?: LeadStatus;
};
