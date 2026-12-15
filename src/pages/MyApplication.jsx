import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, Trash2, Search, ClipboardList, Send, Loader2 } from "lucide-react";
import { useI18n } from "../i18n-context.js";
import { useToast } from "../lib/toast.jsx";
import { apiRequest } from "../lib/api.js";
import { useApi } from "../lib/useApi.js";
import { taka, formatDate } from "../lib/format.js";
import { statusLabel } from "../lib/mapping.js";
import {
  PageHeader,
  Card,
  Badge,
  EmptyState,
  LoadingState,
  ErrorState,
  Modal,
  DataRow,
} from "../components/ui.jsx";

const STATUS_FILTERS = [
  "All",
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
];

export default function MyApplication() {
  const { t } = useI18n();
  const toast = useToast();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useApi("/api/tenant/applications");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [selected, setSelected] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const applications = useMemo(() => data?.applications ?? [], [data]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return applications.filter((a) => {
      const matchStatus = status === "All" || a.status === status;
      const matchQuery =
        !q ||
        (a.id || "").toLowerCase().includes(q) ||
        (a.applicantName || "").toLowerCase().includes(q) ||
        (a.property?.name || "").toLowerCase().includes(q) ||
        (a.unit?.name || "").toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [applications, query, status]);

  async function submitDraft(app) {
    setBusyId(app.id);
    try {
      await apiRequest(
        `/api/tenant/applications/${encodeURIComponent(app.id)}/submit`,
        { method: "POST" }
      );
      toast(t("Application submitted successfully"));
      setSelected(null);
      reload();
    } catch (err) {
      toast(err?.message || t("Something went wrong. Please try again."), "error");
    } finally {
      setBusyId(null);
    }
  }

  async function onDelete(id) {
    setBusyId(id);
    try {
      await apiRequest(`/api/tenant/applications/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      toast(t("Record deleted"));
      setConfirmDel(null);
      setSelected(null);
      reload();
    } catch (err) {
      toast(err?.message || t("Something went wrong. Please try again."), "error");
    } finally {
      setBusyId(null);
    }
  }

  const deletable = (a) => !["APPROVED", "REJECTED"].includes(a.status);

  return (
    <div>
      <PageHeader
        title="My Application"
        subtitle="Track the status of your rental applications."
      />

      <Card>
        <div className="toolbar">
          <div
            style={{ position: "relative", flex: "1 1 220px", minWidth: 0 }}
          >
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
          <button
            type="button"
            className="btn primary"
            onClick={() => navigate("/apply-for-rent")}
          >
            <ClipboardList size={16} /> {t("Apply now")}
          </button>
        </div>

        {loading ? <LoadingState /> : null}
        {error ? <ErrorState error={error} onRetry={reload} /> : null}

        {!loading && !error && filtered.length === 0 ? (
          <EmptyState
            title="No applications yet"
            hint="You have not submitted any rental application."
            action={
              <button
                type="button"
                className="btn primary"
                onClick={() => navigate("/apply-for-rent")}
              >
                {t("Apply now")}
              </button>
            }
          />
        ) : null}

        {!loading && !error && filtered.length > 0 ? (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>{t("Application ID")}</th>
                  <th>{t("Applicant information")}</th>
                  <th>{t("Property and unit")}</th>
                  <th>{t("Submitted on")}</th>
                  <th>{t("Status")}</th>
                  <th>{t("Actions")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => (
                  <tr key={a.id}>
                    <td style={{ fontWeight: 700 }}>{a.id}</td>
                    <td>
                      {a.applicantName}
                      <div className="small muted">{a.mobile}</div>
                    </td>
                    <td>
                      {a.property?.name || "—"}
                      <div className="small muted">
                        {a.unit?.name ? `${t("Unit")} ${a.unit.name}` : "—"}
                      </div>
                    </td>
                    <td>{formatDate(a.submittedAt || a.createdAt)}</td>
                    <td>
                      <Badge status={a.status} />
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="btn ghost sm"
                          onClick={() => setSelected(a)}
                        >
                          <Eye size={14} /> {t("View")}
                        </button>
                        {a.status === "DRAFT" ? (
                          <button
                            type="button"
                            className="btn primary sm"
                            disabled={busyId === a.id}
                            onClick={() => submitDraft(a)}
                          >
                            {busyId === a.id ? (
                              <Loader2 size={14} className="spin" />
                            ) : (
                              <Send size={14} />
                            )}{" "}
                            {t("Submit")}
                          </button>
                        ) : null}
                        {deletable(a) ? (
                          <button
                            type="button"
                            className="btn danger sm"
                            onClick={() => setConfirmDel(a)}
                          >
                            <Trash2 size={14} /> {t("Delete")}
                          </button>
                        ) : null}
                      </div>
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
        title={selected ? `${t("Application ID")}: ${selected.id}` : ""}
        footer={
          <>
            <button
              type="button"
              className="btn ghost"
              onClick={() => setSelected(null)}
            >
              {t("Close")}
            </button>
            {selected?.status === "DRAFT" ? (
              <button
                type="button"
                className="btn primary"
                disabled={busyId === selected.id}
                onClick={() => submitDraft(selected)}
              >
                {busyId === selected.id ? (
                  <Loader2 size={16} className="spin" />
                ) : (
                  <Send size={16} />
                )}{" "}
                {t("Submit")}
              </button>
            ) : null}
          </>
        }
      >
        {selected ? (
          <div>
            <DataRow label={t("Status")} value={<Badge status={selected.status} />} />
            <DataRow label={t("Full name")} value={selected.applicantName} />
            <DataRow label={t("Phone number")} value={selected.mobile || "—"} />
            <DataRow label={t("Email")} value={selected.email || "—"} />
            <DataRow
              label={t("Property")}
              value={selected.property?.name || "—"}
            />
            <DataRow label={t("Unit")} value={selected.unit?.name || "—"} />
            {selected.unit?.rent ? (
              <DataRow label={t("Amount")} value={taka(selected.unit.rent)} />
            ) : null}
            <DataRow
              label={t("Preferred move-in date")}
              value={formatDate(selected.moveInDate)}
            />
            <DataRow label={t("Occupation")} value={selected.occupation || "—"} />
            <DataRow
              label={t("Permanent address")}
              value={selected.permanentAddress || "—"}
            />
            <DataRow
              label={t("Present address")}
              value={selected.currentAddress || "—"}
            />
            <DataRow
              label={t("Submitted on")}
              value={formatDate(selected.submittedAt || selected.createdAt)}
            />
            <DataRow
              label={t("Last updated")}
              value={formatDate(selected.updatedAt)}
            />
          </div>
        ) : null}
      </Modal>

      {/* Delete confirm */}
      <Modal
        open={!!confirmDel}
        onClose={() => setConfirmDel(null)}
        title={t("Confirm delete")}
        footer={
          <>
            <button
              type="button"
              className="btn ghost"
              onClick={() => setConfirmDel(null)}
              disabled={busyId === confirmDel?.id}
            >
              {t("Cancel")}
            </button>
            <button
              type="button"
              className="btn danger"
              disabled={busyId === confirmDel?.id}
              onClick={() => onDelete(confirmDel.id)}
            >
              {busyId === confirmDel?.id ? (
                <Loader2 size={16} className="spin" />
              ) : (
                <Trash2 size={16} />
              )}{" "}
              {t("Delete")}
            </button>
          </>
        }
      >
        <p>{t("Delete this request?")}</p>
      </Modal>
    </div>
  );
}
