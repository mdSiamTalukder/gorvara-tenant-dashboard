import { useMemo, useState } from "react";
import { Search, Plus, Eye, Loader2 } from "lucide-react";
import { useI18n } from "../i18n-context.js";
import { useToast } from "../lib/toast.jsx";
import { apiRequest } from "../lib/api.js";
import { useApi } from "../lib/useApi.js";
import { formatDate, REQUEST_TYPES, REQUEST_TYPE_LABELS, statusLabel } from "../lib/mapping.js";
import {
  PageHeader,
  Card,
  Badge,
  EmptyState,
  LoadingState,
  ErrorState,
  Modal,
  Field,
  DataRow,
} from "../components/ui.jsx";

const STATUS_FILTERS = [
  "All",
  "SUBMITTED",
  "IN_REVIEW",
  "IN_PROGRESS",
  "COMPLETED",
  "REJECTED",
];

const EMPTY = { subject: "", description: "", type: "MAINTENANCE" };

export default function Requests() {
  const { t } = useI18n();
  const toast = useToast();
  const { data, loading, error, reload } = useApi("/api/tenant/requests");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [selected, setSelected] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [draft, setDraft] = useState(EMPTY);
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const requests = useMemo(() => data?.requests ?? [], [data]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return requests.filter((r) => {
      const matchStatus = status === "All" || r.status === status;
      const matchQuery =
        !q ||
        (r.subject || "").toLowerCase().includes(q) ||
        (r.description || "").toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [requests, query, status]);

  function openNew() {
    setDraft(EMPTY);
    setFormError(null);
    setFormOpen(true);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setFormError(null);
    if (!draft.subject.trim() || !draft.description.trim()) {
      setFormError(t("Please fill all required fields"));
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest("/api/tenant/requests", {
        method: "POST",
        body: {
          subject: draft.subject.trim(),
          description: draft.description.trim(),
          type: draft.type,
        },
      });
      toast(t("Request submitted"));
      setFormOpen(false);
      setDraft(EMPTY);
      reload();
    } catch (err) {
      setFormError(err?.message || t("Something went wrong. Please try again."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Requests"
        subtitle="Submit and track maintenance requests."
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
          <div className="spacer" />
          <button type="button" className="btn primary" onClick={openNew}>
            <Plus size={16} /> {t("Add request")}
          </button>
        </div>

        {loading ? <LoadingState /> : null}
        {error ? <ErrorState error={error} onRetry={reload} /> : null}

        {!loading && !error && filtered.length === 0 ? (
          <EmptyState
            title="No requests found"
            action={
              <button type="button" className="btn primary" onClick={openNew}>
                {t("Add request")}
              </button>
            }
          />
        ) : null}

        {!loading && !error && filtered.length > 0 ? (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>{t("Request title")}</th>
                  <th>{t("Type")}</th>
                  <th>{t("Submitted on")}</th>
                  <th>{t("Status")}</th>
                  <th>{t("Actions")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{r.subject}</div>
                      <div className="small muted">{r.id}</div>
                    </td>
                    <td>
                      <Badge status="Active">
                        {t(REQUEST_TYPE_LABELS[r.type] || r.type || "—")}
                      </Badge>
                    </td>
                    <td>{formatDate(r.createdAt)}</td>
                    <td>
                      <Badge status={r.status} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn ghost sm"
                        onClick={() => setSelected(r)}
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

      {/* Detail modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={t("Request details")}
        footer={
          <button
            type="button"
            className="btn ghost"
            onClick={() => setSelected(null)}
          >
            {t("Close")}
          </button>
        }
      >
        {selected ? (
          <div>
            <DataRow label={t("Title")} value={selected.subject} />
            <DataRow
              label={t("Type")}
              value={t(REQUEST_TYPE_LABELS[selected.type] || selected.type || "—")}
            />
            <DataRow label={t("Status")} value={<Badge status={selected.status} />} />
            <DataRow
              label={t("Submitted on")}
              value={formatDate(selected.createdAt)}
            />
            <DataRow
              label={t("Last updated")}
              value={formatDate(selected.updatedAt)}
            />
            <p style={{ marginTop: 12, fontSize: 13.5 }}>
              {selected.description || "—"}
            </p>
          </div>
        ) : null}
      </Modal>

      {/* Create modal */}
      <Modal
        open={formOpen}
        onClose={() => !submitting && setFormOpen(false)}
        title={t("New request")}
        footer={
          <>
            <button
              type="button"
              className="btn ghost"
              onClick={() => setFormOpen(false)}
              disabled={submitting}
            >
              {t("Cancel")}
            </button>
            <button
              type="submit"
              form="request-form"
              className="btn primary"
              disabled={submitting}
            >
              {submitting ? (
                <Loader2 size={16} className="spin" />
              ) : (
                <Plus size={16} />
              )}{" "}
              {t("Submit")}
            </button>
          </>
        }
      >
        <form id="request-form" onSubmit={onSubmit}>
          {formError ? (
            <div className="notice" style={{ marginBottom: 12 }} role="alert">
              {formError}
            </div>
          ) : null}
          <div className="form-grid">
            <Field label={t("Request title")} required full htmlFor="reqTitle">
              <input
                id="reqTitle"
                value={draft.subject}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, subject: e.target.value }))
                }
              />
            </Field>
            <Field label={t("Type")} htmlFor="reqType">
              <select
                id="reqType"
                value={draft.type}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, type: e.target.value }))
                }
              >
                {REQUEST_TYPES.map((tp) => (
                  <option key={tp} value={tp}>
                    {t(REQUEST_TYPE_LABELS[tp])}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t("Description")} required full htmlFor="reqDesc">
              <textarea
                id="reqDesc"
                value={draft.description}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, description: e.target.value }))
                }
              />
            </Field>
          </div>
        </form>
      </Modal>
    </div>
  );
}
