export const PROJECT_STATUSES = ["Preconstruction", "Construction", "Close-out"] as const;
export const DAILY_STATUSES = ["Pending", "Ready for Review", "Approved", "Rejected"] as const;
export const RFI_STATUSES = ["Draft", "Open", "Closed"] as const;
export const SUBMITTAL_STATUSES = [
  "Open",
  "Submitted",
  "Approved",
  "Revise and Resubmit",
  "Rejected",
  "Closed",
] as const;
export const CONTRACT_STATUSES = ["Draft", "Ready for Review", "Approved", "Rejected"] as const;
export const CHANGE_STATUSES = ["Draft", "Ready for Review", "Approved", "Rejected"] as const;

export const CHANGE_KINDS = [
  { kind: "pco", label: "Potential change orders", short: "Potential change order", prefix: "PCO" },
  { kind: "cor", label: "Change order requests", short: "Change order request", prefix: "COR" },
  { kind: "sco", label: "Subcontract change orders", short: "Subcontract change order", prefix: "SCO" },
  { kind: "prime", label: "Prime change orders", short: "Prime change order", prefix: "PCCO" },
] as const;

export type ChangeKind = (typeof CHANGE_KINDS)[number]["kind"];

export function isChangeKind(value: string): value is ChangeKind {
  return CHANGE_KINDS.some((item) => item.kind === value);
}

export function changeMeta(kind: ChangeKind) {
  return CHANGE_KINDS.find((item) => item.kind === kind)!;
}
