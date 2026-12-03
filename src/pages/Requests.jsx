import { useMemo, useState } from "react";
import { Search, Plus, Eye, Pencil, Trash2 } from "lucide-react";
import { useI18n } from "../i18n-context.js";
import { useToast } from "../lib/toast.jsx";
import { useLocalStorage } from "../lib/useLocalStorage.js";
import { KEYS } from "../lib/storageKeys.js";
import { formatDate } from "../lib/format.js";
import { REQUESTS } from "../data/sampleData.js";
import {
  PageHeader,
  Card,
  Badge,
  EmptyState,
  Modal,
  Field,
  DataRow,
} from "../components/ui.jsx";

const STATUSES = ["All", "Open", "In Progress", "Resolved"];
const PRIORITIES = ["High", "Medium", "Low"];

export default function Requests() {
  const { t, lang } = useI18n();
  const toast = useToast();
  const [requests, setRequests] = useLocalStorage(KEYS.requests, REQUESTS);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [selected, setSelected] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState({ title: "", description: "", priority: "Medium" });
  const [confirmDel, setConfirmDel] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return requests.filter((r) => {
      const matchStatus = status === "All" || r.status === status;
      const title = lang === "bn" && r.titleBn ? r.titleBn : r.title;
      const matchQuery =
        !q || title.toLowerCase().includes(q) || r.id.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [requests, query, status, lang]);

  function openNew() {
    setEditing(null);
    setDraft({ title: "", description: "", priority: "Medium" });
    setFormOpen(true);
  }

  function openEdit(r) {
    setEditing(r);
    setDraft({ title: r.title, description: r.description, priority: r.priority });
    setSelected(null);
    setFormOpen(true);
  }

  function onSubmit(e) {
    e.preventDefault();
    if (!draft.title.trim()) {
      toast(t("This field is required"), "error");
      return;
    }
    if (editing) {
      setRequests((list) =>
        list.map((r) =>
          r.id === editing.id
            ? {
                ...r,
                title: draft.title.trim(),
                titleBn: r.titleBn,
                description: draft.description,
                priority: draft.priority,
              }
            : r
        )
      );
      toast(t("Request updated"));
    } else {
      const record = {
        id: `REQ-${Date.now().toString().slice(-4)}`,
        title: draft.title.trim(),
        description: draft.description,
        priority: draft.priority,
        status: "Open",
        submittedOn: new Date().toISOString().slice(0, 10),
      };
      setRequests((list) => [record, ...list]);
      toast(t("Request submitted"));
    }
    setFormOpen(false);
    setEditing(null);
  }

  function onDelete(id) {
    setRequests((list) => list.filter((r) => r.id !== id));
    setConfirmDel(null);
    toast(t("Request deleted"));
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
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s === "All" ? t("All") : t(s)}
              </option>
            ))}
          </select>
          <div className="spacer" />
          <button type="button" className="btn primary" onClick={openNew}>
            <Plus size={16} /> {t("Add request")}
          </button>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No requests found"
            action={
              <button type="button" className="btn primary" onClick={openNew}>
                {t("Add request")}
              </button>
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>{t("Request title")}</th>
                  <th>{t("Priority")}</th>
                  <th>{t("Submitted on")}</th>
                  <th>{t("Status")}</th>
                  <th>{t("Actions")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>
                        {lang === "bn" && r.titleBn ? r.titleBn : r.title}
                      </div>
                      <div className="small muted">{r.id}</div>
                    </td>
                    <td>
                      <Badge
                        status={
                          r.priority === "High"
                            ? "Overdue"
                            : r.priority === "Medium"
                            ? "Pending"
                            : "Active"
                        }
                      >
                        {t(r.priority)}
                      </Badge>
                    </td>
                    <td>{formatDate(r.submittedOn)}</td>
                    <td>
                      <Badge status={r.status} />
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="btn ghost sm"
                          onClick={() => setSelected(r)}
                        >
                          <Eye size={14} /> {t("View")}
                        </button>
                        <button
                          type="button"
                          className="btn ghost sm"
                          onClick={() => openEdit(r)}
                        >
                          <Pencil size={14} /> {t("Edit")}
                        </button>
                        <button
                          type="button"
                          className="btn danger sm"
                          onClick={() => setConfirmDel(r)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Detail modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={t("Request details")}
        footer={
          <>
            <button
              type="button"
              className="btn ghost"
              onClick={() => setSelected(null)}
            >
              {t("Close")}
            </button>
            {selected ? (
              <button
                type="button"
                className="btn primary"
                onClick={() => openEdit(selected)}
              >
                <Pencil size={16} /> {t("Edit")}
              </button>
            ) : null}
          </>
        }
      >
        {selected ? (
          <div>
            <DataRow
              label={t("Title")}
              value={lang === "bn" && selected.titleBn ? selected.titleBn : selected.title}
            />
            <DataRow label={t("Priority")} value={t(selected.priority)} />
            <DataRow label={t("Status")} value={<Badge status={selected.status} />} />
            <DataRow
              label={t("Submitted on")}
              value={formatDate(selected.submittedOn)}
            />
            <p style={{ marginTop: 12, fontSize: 13.5 }}>
              {selected.description || "—"}
            </p>
          </div>
        ) : null}
      </Modal>

      {/* Create / edit modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? t("Edit") : t("New request")}
        footer={
          <>
            <button
              type="button"
              className="btn ghost"
              onClick={() => setFormOpen(false)}
            >
              {t("Cancel")}
            </button>
            <button type="submit" form="request-form" className="btn primary">
              {editing ? t("Save") : t("Submit")}
            </button>
          </>
        }
      >
        <form id="request-form" onSubmit={onSubmit}>
          <div className="form-grid">
            <Field label={t("Request title")} required full htmlFor="reqTitle">
              <input
                id="reqTitle"
                value={draft.title}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, title: e.target.value }))
                }
              />
            </Field>
            <Field label={t("Priority")} htmlFor="reqPriority">
              <select
                id="reqPriority"
                value={draft.priority}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, priority: e.target.value }))
                }
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {t(p)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t("Description")} full htmlFor="reqDesc">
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
            >
              {t("Cancel")}
            </button>
            <button
              type="button"
              className="btn danger"
              onClick={() => onDelete(confirmDel.id)}
            >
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