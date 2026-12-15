// Shared display helpers: backend enums -> translated labels and badge tones,
// plus date/size formatting used across pages.

/** Invoice / payment / application / request status -> badge tone. */
export const STATUS_TONES = {
  // Invoice
  DRAFT: "gray",
  UNPAID: "red",
  PARTIALLY_PAID: "amber",
  PAID: "green",
  OVERDUE: "red",
  CANCELLED: "gray",
  // Payment
  PENDING: "amber",
  COMPLETED: "green",
  FAILED: "red",
  REFUNDED: "blue",
  // Application / tenant request
  SUBMITTED: "blue",
  UNDER_REVIEW: "amber",
  APPROVED: "green",
  REJECTED: "red",
  IN_REVIEW: "amber",
  IN_PROGRESS: "blue",
};

/** Human labels for backend enum values (English; t() translates via key). */
export const STATUS_LABELS = {
  DRAFT: "Draft",
  UNPAID: "Unpaid",
  PARTIALLY_PAID: "Partially paid",
  PAID: "Paid",
  OVERDUE: "Overdue",
  CANCELLED: "Cancelled",
  PENDING: "Pending",
  COMPLETED: "Completed",
  FAILED: "Failed",
  REFUNDED: "Refunded",
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  IN_REVIEW: "In review",
  IN_PROGRESS: "In progress",
};

export function statusLabel(status) {
  return STATUS_LABELS[status] ?? status ?? "";
}

export function statusTone(status) {
  return STATUS_TONES[status] ?? "gray";
}

/** Payment methods accepted by POST /api/tenant/payments. */
export const PAYMENT_METHODS = [
  "CASH",
  "BANK_TRANSFER",
  "MOBILE_BANKING",
  "CARD",
  "CHEQUE",
  "OTHER",
];

export const PAYMENT_METHOD_LABELS = {
  CASH: "Cash",
  BANK_TRANSFER: "Bank transfer",
  MOBILE_BANKING: "Mobile banking",
  CARD: "Card",
  CHEQUE: "Cheque",
  OTHER: "Other",
};

/** Tenant request types accepted by POST /api/tenant/requests. */
export const REQUEST_TYPES = [
  "MAINTENANCE",
  "REPAIR",
  "PLUMBING",
  "ELECTRICAL",
  "OTHER",
];

export const REQUEST_TYPE_LABELS = {
  MAINTENANCE: "Maintenance",
  REPAIR: "Repair",
  PLUMBING: "Plumbing",
  ELECTRICAL: "Electrical",
  OTHER: "Other",
};

/** Format an ISO date or date-only string for display. */
export function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/** Human readable file size (backend sends fileSize in bytes). */
export function formatFileSize(bytes) {
  const n = Number(bytes);
  if (!n || n < 0) return "—";
  if (n < 1024) return `${n} B`;
  const units = ["KB", "MB", "GB"];
  let value = n / 1024;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i += 1;
  }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[i]}`;
}

/** Short id for display: first 8 chars of a UUID. */
export function shortId(id) {
  if (!id) return "—";
  const s = String(id);
  return s.length > 12 ? `${s.slice(0, 8)}…` : s;
}
