import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useI18n } from "../i18n-context.js";
import { useApi } from "../lib/useApi.js";
import { taka } from "../lib/format.js";
import {
  PAYMENT_METHOD_LABELS,
  formatDate,
} from "../lib/mapping.js";
import {
  PageHeader,
  Card,
  Badge,
  EmptyState,
  LoadingState,
  ErrorState,
} from "../components/ui.jsx";

export default function History() {
  const { t } = useI18n();
  const { data, loading, error, reload } = useApi("/api/tenant/payments");
  const [query, setQuery] = useState("");
  const [method, setMethod] = useState("All");

  const payments = useMemo(() => data?.payments ?? [], [data]);

  const methods = useMemo(() => {
    const set = new Set(payments.map((p) => p.method).filter(Boolean));
    return [...set].sort();
  }, [payments]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return payments.filter((p) => {
      const matchMethod = method === "All" || p.method === method;
      const matchQuery =
        !q ||
        (p.transactionId || "").toLowerCase().includes(q) ||
        (p.reference || "").toLowerCase().includes(q) ||
        (p.invoice?.invoiceNumber || "").toLowerCase().includes(q) ||
        (p.notes || "").toLowerCase().includes(q);
      return matchMethod && matchQuery;
    });
  }, [payments, query, method]);

  const total = filtered.reduce((s, p) => s + (Number(p.amount) || 0), 0);

  return (
    <div>
      <PageHeader
        title="History"
        subtitle="Your payment history with Gorvara."
      />

      <Card>
        <div className="toolbar">
          <div style={{ position: "relative", flex: "1 1 220px", minWidth: 0 }}>
            <Search
              size={16}
              style={{
                position: "absolute",
                left: 11,
                top: "50%",
                transform: "translateY(-50%)",
                color: "#8aa0b8",
              }}
            />
            <input
              className="input-search"
              style={{ width: "100%", paddingLeft: 34 }}
              placeholder={t("Search...")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            className="filter-select"
            value={method}
            onChange={(e) => setMethod(e.target.value)}
          >
            <option value="All">{t("All")}</option>
            {methods.map((m) => (
              <option key={m} value={m}>
                {t(PAYMENT_METHOD_LABELS[m] || m)}
              </option>
            ))}
          </select>
          <div className="spacer" />
          {!loading && !error ? (
            <span className="small muted">
              {t("Showing")} {filtered.length} {t("results")} · {t("Amount")}:{" "}
              <strong style={{ color: "#102b46" }}>{taka(total)}</strong>
            </span>
          ) : null}
        </div>

        {loading ? <LoadingState /> : null}
        {error ? <ErrorState error={error} onRetry={reload} /> : null}

        {!loading && !error && filtered.length === 0 ? (
          <EmptyState title="No payment history" />
        ) : null}

        {!loading && !error && filtered.length > 0 ? (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>{t("Transaction ID")}</th>
                  <th>{t("Date")}</th>
                  <th>{t("Invoice")}</th>
                  <th>{t("Amount")}</th>
                  <th>{t("Method")}</th>
                  <th>{t("Reference")}</th>
                  <th>{t("Status")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 700 }}>
                      {p.transactionId || p.id}
                    </td>
                    <td>{formatDate(p.paidAt || p.createdAt)}</td>
                    <td className="small muted">
                      {p.invoice?.invoiceNumber || "—"}
                    </td>
                    <td style={{ fontWeight: 650, color: "#116b58" }}>
                      {taka(p.amount)}
                    </td>
                    <td>{t(PAYMENT_METHOD_LABELS[p.method] || p.method)}</td>
                    <td className="small muted">{p.reference || "—"}</td>
                    <td>
                      <Badge status={p.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
