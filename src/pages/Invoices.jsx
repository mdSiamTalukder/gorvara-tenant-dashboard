import { useMemo, useState } from "react";
import { Eye, Search, ReceiptText } from "lucide-react";
import { useI18n } from "../i18n-context.js";
import { useToast } from "../lib/toast.jsx";
import { useLocalStorage } from "../lib/useLocalStorage.js";
import { KEYS } from "../lib/storageKeys.js";
import { taka, formatDate } from "../lib/format.js";
import { INVOICES, PAYMENTS, TENANT } from "../data/sampleData.js";
import {
  PageHeader,
  Card,
  Badge,
  EmptyState,
  Modal,
  DataRow,
} from "../components/ui.jsx";

export default function Invoices() {
  const { t, lang } = useI18n();
  const toast = useToast();
  const [invoices, setInvoices] = useLocalStorage(KEYS.invoices, INVOICES);
  const [, setPayments] = useLocalStorage(KEYS.payments, PAYMENTS);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return invoices.filter((inv) => {
      const matchStatus = status === "All" || inv.status === status;
      const matchQuery =
        !q ||
        inv.id.toLowerCase().includes(q) ||
        (lang === "bn" ? inv.monthBn : inv.month).toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [invoices, query, status, lang]);

  function payNow(inv) {
    setInvoices((list) =>
      list.map((i) =>
        i.id === inv.id
          ? { ...i, paid: i.total, due: 0, status: "Paid" }
          : i
      )
    );
    setPayments((list) => [
      {
        id: `TXN-${Date.now().toString().slice(-6)}`,
        date: new Date().toISOString().slice(0, 10),
        amount: inv.due,
        method: "Demo Card",
        reference: `DEMO-${inv.id}`,
        status: "Paid",
        note: `Demo payment for ${inv.month}`,
      },
      ...list,
    ]);
    setSelected(null);
    toast(t("Payment successful (demo)"));
  }

  return (
    <div>
      <PageHeader
        title="Invoices"
        subtitle="View and track your monthly invoices."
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
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="All">{t("All")}</option>
            <option value="Paid">{t("Paid")}</option>
            <option value="Due">{t("Due")}</option>
            <option value="Overdue">{t("Overdue")}</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="No invoices found" />
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>{t("Invoice")}</th>
                  <th>{t("Month")}</th>
                  <th>{t("Total amount")}</th>
                  <th>{t("Amount paid")}</th>
                  <th>{t("Amount due")}</th>
                  <th>{t("Status")}</th>
                  <th>{t("Actions")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((inv) => (
                  <tr key={inv.id}>
                    <td style={{ fontWeight: 700 }}>{inv.id}</td>
                    <td>{lang === "bn" ? inv.monthBn : inv.month}</td>
                    <td>{taka(inv.total)}</td>
                    <td style={{ color: "#116b58", fontWeight: 650 }}>
                      {taka(inv.paid)}
                    </td>
                    <td
                      style={{
                        color: inv.due > 0 ? "#b42318" : "#667b91",
                        fontWeight: 650,
                      }}
                    >
                      {taka(inv.due)}
                    </td>
                    <td>
                      <Badge status={inv.status} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn ghost sm"
                        onClick={() => setSelected(inv)}
                      >
                        <Eye size={14} /> {t("View")}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `${t("Invoice details")} — ${selected.id}` : ""}
        footer={
          <>
            <button
              type="button"
              className="btn ghost"
              onClick={() => setSelected(null)}
            >
              {t("Close")}
            </button>
            {selected && selected.due > 0 ? (
              <button
                type="button"
                className="btn primary"
                onClick={() => payNow(selected)}
              >
                <ReceiptText size={16} /> {t("Pay now (demo)")}
              </button>
            ) : null}
          </>
        }
      >
        {selected ? (
          <div>
            <DataRow label={t("Tenant")} value={TENANT.name} />
            <DataRow
              label={t("Month")}
              value={lang === "bn" ? selected.monthBn : selected.month}
            />
            <DataRow label={t("Total amount")} value={taka(selected.total)} />
            <DataRow label={t("Amount paid")} value={taka(selected.paid)} />
            <DataRow label={t("Amount due")} value={taka(selected.due)} />
            <DataRow label={t("Status")} value={<Badge status={selected.status} />} />
            <DataRow label={t("Date")} value={formatDate(selected.issuedOn)} />
            <p className="small muted" style={{ marginTop: 12 }}>
              {t("Demo payment only — no real transaction will occur.")}
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}