import { useMemo, useState } from "react";
import { Search, Plus, Printer, Download, Eye, Pencil, Trash2 } from "lucide-react";
import { useI18n } from "../i18n-context.js";
import { useToast } from "../lib/toast.jsx";
import { useLocalStorage } from "../lib/useLocalStorage.js";
import { KEYS } from "../lib/storageKeys.js";
import { formatDate } from "../lib/format.js";
import { NOTIFICATIONS } from "../data/sampleData.js";
import {
  Card,
  Badge,
  EmptyState,
  Modal,
  Field,
  DataRow,
} from "../components/ui.jsx";

const STATUSES = ["Sent", "Read"];

export default function Notifications() {
  const { t, lang } = useI18n();
  const toast = useToast();
  const [notifications, setNotifications] = useLocalStorage(
    KEYS.notifications,
    NOTIFICATIONS
  );
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [draft, setDraft] = useState({ title: "", message: "", status: "Sent" });
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [editDraft, setEditDraft] = useState({ title: "", message: "", status: "Sent" });
  const [confirmDel, setConfirmDel] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return notifications;
    return notifications.filter((n) => {
      const title = lang === "bn" && n.titleBn ? n.titleBn : n.title;
      return (
        title.toLowerCase().includes(q) ||
        (n.tenant || "").toLowerCase().includes(q) ||
        (n.status || "").toLowerCase().includes(q)
      );
    });
  }, [notifications, search, lang]);

  function onAdd(e) {
    e.preventDefault();
    if (!draft.title.trim()) {
      toast(t("This field is required"), "error");
      return;
    }
    const record = {
      id: `n-${Date.now()}`,
      title: draft.title.trim(),
      message: draft.message,
      tenant: "Fatema Akter",
      status: draft.status,
      date: new Date().toISOString().slice(0, 10),
      read: draft.status === "Read",
    };
    setNotifications((list) => [record, ...list]);
    setDraft({ title: "", message: "", status: "Sent" });
    setAddOpen(false);
    toast(t("Record saved"));
  }

  function openEdit(n) {
    setEditing(n);
    setEditDraft({ title: n.title, message: n.message || "", status: n.status || "Sent" });
    setSelected(null);
  }

  function onEdit(e) {
    e.preventDefault();
    if (!editDraft.title.trim()) {
      toast(t("This field is required"), "error");
      return;
    }
    setNotifications((list) =>
      list.map((n) =>
        n.id === editing.id
          ? {
              ...n,
              title: editDraft.title.trim(),
              message: editDraft.message,
              status: editDraft.status,
              read: editDraft.status === "Read",
            }
          : n
      )
    );
    setEditing(null);
    toast(t("Record saved"));
  }

  function onDelete(id) {
    setNotifications((list) => list.filter((n) => n.id !== id));
    setConfirmDel(null);
    toast(t("Record deleted"));
  }

  function onExport() {
    const header = ["Title", "Tenant", "Status"];
    const rows = filtered.map((n) => [
      lang === "bn" && n.titleBn ? n.titleBn : n.title,
      n.tenant || "",
      n.status || "",
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "notifications.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast(t("CSV exported"));
  }

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 6,
        }}
      >
        <div>
          <h1 className="page-title">{t("Notifications")}</h1>
          <div className="page-sub">
            {t("Working sample with editable sample data")}
          </div>
        </div>
        <button type="button" className="btn primary" onClick={() => setAddOpen(true)}>
          <Plus size={16} /> {t("Add")}
        </button>
      </div>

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
              onKeyDown={(e) => {
                if (e.key === "Enter") setSearch(query);
              }}
            />
          </div>
          <button type="button" className="btn ghost" onClick={() => setSearch(query)}>
            <Search size={15} /> {t("Search")}
          </button>
          <button type="button" className="btn ghost" onClick={onExport}>
            <Download size={15} /> {t("Export CSV")}
          </button>
          <button type="button" className="btn ghost" onClick={() => window.print()}>
            <Printer size={15} /> {t("Print")}
          </button>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No notifications"
            action={
              <button type="button" className="btn primary" onClick={() => setAddOpen(true)}>
                {t("Add")}
              </button>
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>{t("Title")}</th>
                  <th>{t("Tenant")}</th>
                  <th>{t("Status")}</th>
                  <th>{t("Action")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((n) => (
                  <tr key={n.id}>
                    <td style={{ fontWeight: 650 }}>
                      {lang === "bn" && n.titleBn ? n.titleBn : n.title}
                    </td>
                    <td>{n.tenant || "—"}</td>
                    <td>
                      <Badge status={n.status || "Sent"}>{t(n.status || "Sent")}</Badge>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="btn ghost sm"
                          onClick={() => setSelected(n)}
                        >
                          <Eye size={14} /> {t("View")}
                        </button>
                        <button
                          type="button"
                          className="btn ghost sm"
                          onClick={() => openEdit(n)}
                        >
                          <Pencil size={14} /> {t("Edit")}
                        </button>
                        <button
                          type="button"
                          className="btn danger sm"
                          onClick={() => setConfirmDel(n)}
                        >
                          <Trash2 size={14} /> {t("Delete")}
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

      {/* Add modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={t("Add")}
        footer={
          <>
            <button type="button" className="btn ghost" onClick={() => setAddOpen(false)}>
              {t("Cancel")}
            </button>
            <button type="submit" form="notif-add-form" className="btn primary">
              {t("Add")}
            </button>
          </>
        }
      >
        <form id="notif-add-form" onSubmit={onAdd}>
          <div className="form-grid">
            <Field label={t("Title")} required full htmlFor="nTitle">
              <input
                id="nTitle"
                value={draft.title}
                onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
              />
            </Field>
            <Field label={t("Message")} full htmlFor="nMsg">
              <textarea
                id="nMsg"
                value={draft.message}
                onChange={(e) => setDraft((d) => ({ ...d, message: e.target.value }))}
              />
            </Field>
            <Field label={t("Status")} htmlFor="nStatus">
              <select
                id="nStatus"
                value={draft.status}
                onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value }))}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {t(s)}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </form>
      </Modal>

      {/* View modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={t("View")}
        footer={
          <>
            <button type="button" className="btn ghost" onClick={() => setSelected(null)}>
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
            <DataRow label={t("Tenant")} value={selected.tenant || "—"} />
            <DataRow
              label={t("Status")}
              value={<Badge status={selected.status || "Sent"}>{t(selected.status || "Sent")}</Badge>}
            />
            <DataRow label={t("Date")} value={formatDate(selected.date)} />
            {selected.message ? (
              <p style={{ marginTop: 12, fontSize: 13.5 }}>{selected.message}</p>
            ) : null}
          </div>
        ) : null}
      </Modal>

      {/* Edit modal */}
      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={t("Edit")}
        footer={
          <>
            <button type="button" className="btn ghost" onClick={() => setEditing(null)}>
              {t("Cancel")}
            </button>
            <button type="submit" form="notif-edit-form" className="btn primary">
              {t("Save")}
            </button>
          </>
        }
      >
        <form id="notif-edit-form" onSubmit={onEdit}>
          <div className="form-grid">
            <Field label={t("Title")} required full htmlFor="editNTitle">
              <input
                id="editNTitle"
                value={editDraft.title}
                onChange={(e) =>
                  setEditDraft((d) => ({ ...d, title: e.target.value }))
                }
              />
            </Field>
            <Field label={t("Message")} full htmlFor="editNMsg">
              <textarea
                id="editNMsg"
                value={editDraft.message}
                onChange={(e) =>
                  setEditDraft((d) => ({ ...d, message: e.target.value }))
                }
              />
            </Field>
            <Field label={t("Status")} htmlFor="editNStatus">
              <select
                id="editNStatus"
                value={editDraft.status}
                onChange={(e) =>
                  setEditDraft((d) => ({ ...d, status: e.target.value }))
                }
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {t(s)}
                  </option>
                ))}
              </select>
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
            <button type="button" className="btn ghost" onClick={() => setConfirmDel(null)}>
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