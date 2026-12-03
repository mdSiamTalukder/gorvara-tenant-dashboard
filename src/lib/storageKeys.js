// Centralized localStorage keys for demo data.
export const KEYS = {
  applications: "gorvara_demo_applications",
  invoices: "gorvara_demo_invoices",
  payments: "gorvara_demo_payments",
  documents: "gorvara_demo_documents",
  requests: "gorvara_demo_requests",
  notifications: "gorvara_demo_notifications",
};

export const DEMO_PREFIX = "gorvara_demo_";

export function resetDemoData() {
  try {
    const toRemove = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith(DEMO_PREFIX)) toRemove.push(k);
    }
    toRemove.forEach((k) => localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
}