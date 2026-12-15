import { useMemo, useState } from "react";
import { Eye, Search, ReceiptText, Loader2 } from "lucide-react";
import { useI18n } from "../i18n-context.js";
import { useToast } from "../lib/toast.jsx";
import { apiRequest } from "../lib/api.js";
import { useApi } from "../lib/useApi.js";
import { taka, formatDate } from "../lib/format.js";
import {
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABELS,
  statusLabel,
} from "../lib/mapping.js";
import {
  PageHeader,
  Card,
  Badge,
  EmptyState,
  LoadingState,
  ErrorState,
  Modal,
  DataRow,
  Field,
} from "../components/ui.jsx";

const STATUS_FILTERS = [
  "All",
  "UNPAID",
  "PARTIALLY_PAID",
  "PAID",
  "OVERDUE",
];

export default function Invoices() {
  const { t } = useI18n();
  const toast = useToast();
  const { data, loading, error, reload } = useApi("/api/tenant/invoices");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [selected, setSelected] = useState(null);
  const [paying, setPaying] = useState(false);
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState("BANK_TRANSFER");
  const [submitting, setSubmitting] = useState(false);

  const invoices = useMemo(() => data?.invoices ?? [], [data]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return invoices.filter((inv) => {
      const matchStatus = status === "All" || inv.status === status;
      const matchQuery =
        !q ||
        (inv.invoiceNumber || "").toLowerCase().includes(q) ||
        (inv.title || "").toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [invoices, query, status]);

  function openPay(inv) {
    setPayAmount(String(inv.outstandingAmount ?? inv.amount ?? ""));
    setPayMethod("BANK_TRANSFER");
    setPaying(true);
  }

  async function submitPayment(e) {
    e.preventDefault();
    const amount = Number(payAmount);
    if (!amount || amount <= 0) {
      toast(t("Please fill all required fields"), "error");
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest("/api/tenant/payments", {
        method: "POST",
        body: { invoiceId: selected.id, amount, method: payMethod },
      });
      toast(t("Payment submitted successfully"));
      setPaying(false);
      setSelected(null);
      reload();
    } catch (err) {
      toast(err?.message || t("Something went wrong. Please try again."), "error");
    } finally {
      setSubmitting(false);
    }
  }

  const canPay =
    selected &&
    selected.outstandingAmount > 0 &&
    ["UNPAID", "PARTIALLY_PAID", "OVERDUE"].includes(selected.status);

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
            {STATUS_FILTERS.map((s) => (
              <option key={s} value={s}>
                {s === "All" ? t("All") : t(statusLabel(s))}
              </option>
            ))}
          </select>
        </div>

        {loading ? <LoadingState /> : null}
        {error ? <ErrorState error={error} onRetry={reload} /> : null}

        {!loading && !error && filtered.length === 0 ? (
          <EmptyState title="No invoices found" />
        ) : null}

        {!loading && !error && filtered.length > 0 ? (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>{t("Invoice")}</th>
                  <th>{t("Title")}</th>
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
                    <td style={{ fontWeight: 700 }}>
                      {inv.invoiceNumber || inv.id}
                    </td>
                    <td>{inv.title || "—"}</td>
                    <td>{taka(inv.amount)}</td>
                    <td style={{ color: "#116b58", fontWeight: 650 }}>
                      {taka(inv.paidAmount)}
                    </td>
                    <td
                      style={{
                        color:
                          inv.outstandingAmount > 0 ? "#b42318" : "#667b91",
                        fontWeight: 650,
                      }}
                    >
                      {taka(inv.outstandingAmount)}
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
        ) : null}
      </Card>

      {/* Invoice details */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `${t("Invoice details")} — ${selected.invoiceNumber || selected.id}` : ""}
        footer={
          <>
            <button
              type="button"
              className="btn ghost"
              onClick={() => setSelected(null)}
            >
              {t("Close")}
            </button>
            {canPay ? (
              <button
                type="button"
                className="btn primary"
                onClick={() => openPay(selected)}
              >
                <ReceiptText size={16} /> {t("Pay now")}
              </button>
            ) : null}
          </>
        }
      >
        {selected ? (
          <div>
            <DataRow label={t("Invoice")} value={selected.invoiceNumber || selected.id} />
            <DataRow label={t("Title")} value={selected.title || "—"} />
            <DataRow label={t("Total amount")} value={taka(selected.amount)} />
            <DataRow label={t("Amount paid")} value={taka(selected.paidAmount)} />
            <DataRow label={t("Amount due")} value={taka(selected.outstandingAmount)} />
            <DataRow label={t("Status")} value={<Badge status={selected.status} />} />
            <DataRow label={t("Issue date")} value={formatDate(selected.issueDate)} />
            <DataRow label={t("Due date")} value={formatDate(selected.dueDate)} />
            {selected.description ? (
              <p className="small muted" style={{ marginTop: 12 }}>
                {selected.description}
              </p>
            ) : null}
          </div>
        ) : null}
      </Modal>

      {/* Payment modal */}
      <Modal
        open={paying}
        onClose={() => !submitting && setPaying(false)}
        title={t("Pay invoice")}
        footer={
          <>
            <button
              type="button"
              className="btn ghost"
              onClick={() => setPaying(false)}
              disabled={submitting}
            >
              {t("Cancel")}
            </button>
            <button
              type="submit"
              form="pay-invoice-form"
              className="btn primary"
              disabled={submitting}
            >
              {submitting ? (
                <Loader2 size={16} className="spin" />
              ) : (
                <ReceiptText size={16} />
              )}{" "}
              {t("Submit")}
            </button>
          </>
        }
      >
        <form id="pay-invoice-form" onSubmit={submitPayment}>
          <div className="form-grid">
            <Field label={t("Amount due")} htmlFor="payAmount">
              <input
                id="payAmount"
                type="number"
                min="1"
                step="0.01"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
              />
            </Field>
            <Field label={t("Method")} required htmlFor="payMethod">
              <select
                id="payMethod"
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value)}
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {t(PAYMENT_METHOD_LABELS[m])}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <p className="small muted" style={{ marginTop: 8 }}>
            {t("Payment is recorded on your account immediately.")}
          </p>
        </form>
      </Modal>
    </div>
  );
}
