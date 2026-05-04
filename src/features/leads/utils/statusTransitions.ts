import type { LeadStatus } from "../types";

/**
 * Status flow:
 *   NEW -> CONTACTED -> QUALIFIED -> CONVERTED
 *   NEW | CONTACTED | QUALIFIED -> LOST
 *   CONVERTED, LOST are terminal.
 */
export function getValidTransitions(status: LeadStatus): LeadStatus[] {
  switch (status) {
    case "NEW":
      return ["CONTACTED", "LOST"];
    case "CONTACTED":
      return ["QUALIFIED", "LOST"];
    case "QUALIFIED":
      return ["CONVERTED", "LOST"];
    case "CONVERTED":
    case "LOST":
      return [];
    default:
      return [];
  }
}

export function isTerminal(status: LeadStatus): boolean {
  return status === "CONVERTED" || status === "LOST";
}

export function canTransition(from: LeadStatus, to: LeadStatus): boolean {
  return getValidTransitions(from).includes(to);
}
