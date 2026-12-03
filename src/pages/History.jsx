import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useI18n } from "../i18n-context.js";
import { useLocalStorage } from "../lib/useLocalStorage.js";
import { KEYS } from "../lib/storageKeys.js";
import { taka, formatDate } from "../lib/format.js";
import { PAYMENTS } from "../data/sampleData.js";
import { PageHeader, Card, Badge, EmptyState } from "../components/ui.jsx";

const METHODS = ["bKash", "Nagad", "Bank Transfer", "Demo Card", "Cash"];

export default function History() {
  const { t } = useI18n();
  const [payments] = useLocalStorage(KEYS.payments, PAYMENTS);
  const [query, setQuery] = useState("");
  const [method, setMethod] = useState("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return payments.filter((p) => {
      const matchMethod = method === "All" || p.method === method;
      const matchQuery =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.reference.toLowerCase().includes(q) ||
        p.note.toLowerCase().includes(q);
      return matchMethod && matchQuery;
    });
  }, [payments, query, method]);

  const total = filtered.reduce((s, p) => s + (p.amount || 0), 0);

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
            {METHODS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <div className="spacer" />
          <span className="small muted">
            {t("Showing")} {filtered.length} {t("results")} · {t("Amount")}:{" "}
            <strong style={{ color: "#102b46" }}>{taka(total)}</strong>
          </span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="No payment history" />
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>{t("Transaction ID")}</th>
                  <th>{t("Date")}</th>
                  <th>{t("Amount")}</th>
                  <th>{t("Method")}</th>
                  <th>{t("Reference")}</th>
                  <th>{t("Status")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 700 }}>{p.id}</td>
                    <td>{formatDate(p.date)}</td>
                    <td style={{ fontWeight: 650, color: "#116b58" }}>
                      {taka(p.amount)}
                    </td>
                    <td>{p.method}</td>
                    <td className="small muted">{p.reference}</td>
                    <td>
                      <Badge status={p.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}