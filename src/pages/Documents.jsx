import { useMemo, useState } from "react";
import { Search, Plus, Printer, Download, Eye, Pencil, Trash2 } from "lucide-react";
import { useI18n } from "../i18n-context.js";
import { useToast } from "../lib/toast.jsx";
import { useLocalStorage } from "../lib/useLocalStorage.js";
import { KEYS } from "../lib/storageKeys.js";
import { formatDate } from "../lib/format.js";
import { DOCUMENTS } from "../data/sampleData.js";
import {
  Card,
  Badge,
  EmptyState,
  Modal,
  Field,
  DataRow,
} from "../components/ui.jsx";

const TYPES = ["Agreement", "Receipt", "Other"];

export default function Documents() {
  const { t } = useI18n();
  const toast = useToast();
  const [documents, setDocuments] = useLocalStorage(KEYS.documents, DOCUMENTS);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [draft, setDraft] = useState({ name: "", type: "Agreement", size: "" });
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [editDraft, setEditDraft] = useState({ name: "", type: "Agreement" });
  const [confirmDel, setConfirmDel] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return documents;
    return documents.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        (d.tenant || "").toLowerCase().includes(q) ||
        d.type.toLowerCase().includes(q)
    );
  }, [documents, search]);

  function onAdd(e) {
    e.preventDefault();
    if (!draft.name.trim()) {
      toast(t("This field is required"), "error");
      return;
    }
    const record = {
      id: `doc-${Date.now()}`,
      name: draft.name.trim(),
      tenant: "Fatema Akter",
      type: draft.type,
      typeKey: draft.type,
      uploadedOn: new Date().toISOString().slice(0, 10),
      status: "Active",
      size: draft.size || "—",
    };
    setDocuments((list) => [record, ...list]);
    setDraft({ name: "", type: "Agreement", size: "" });
    setAddOpen(false);
    toast(t("Document added"));
  }

  function openEdit(d) {
    setEditing(d);
    setEditDraft({ name: d.name, type: d.type });
    setSelected(null);
  }

  function onEdit(e) {
    e.preventDefault();
    if (!editDraft.name.trim()) {
      toast(t("This field is required"), "error");
      return;
    }
    setDocuments((list) =>
      list.map((d) =>
        d.id === editing.id
          ? { ...d, name: editDraft.name.trim(), type: editDraft.type, typeKey: editDraft.type }
          : d
      )
    );
    setEditing(null);
    toast(t("Record saved"));
  }

  function onDelete(id) {
    setDocuments((list) => list.filter((d) => d.id !== id));
    setConfirmDel(null);
    toast(t("Record deleted"));
  }

  function onExport() {
    const header = ["Document Name", "Tenant", "Type"];
    const rows = filtered.map((d) => [d.name, d.tenant || "", d.type]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "documents.csv";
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
          <h1 className="page-title">{t("Documents")}</h1>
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
            title="No documents found"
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
                  <th>{t("Document Name")}</th>
                  <th>{t("Tenant")}</th>
                  <th>{t("Type")}</th>
                  <th>{t("Action")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((d) => (
                  <tr key={d.id}>
                    <td style={{ fontWeight: 650 }}>{d.name}</td>
                    <td>{d.tenant || "—"}</td>
                    <td>
                      <Badge status="Active">{t(d.typeKey || d.type)}</Badge>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="btn ghost sm"
                          onClick={() => setSelected(d)}
                        >
                          <Eye size={14} /> {t("View")}
                        </button>
                        <button
                          type="button"
                          className="btn ghost sm"
                          onClick={() => openEdit(d)}
                        >
                          <Pencil size={14} /> {t("Edit")}
                        </button>
                        <button
                          type="button"
                          className="btn danger sm"
                          onClick={() => setConfirmDel(d)}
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
            <button type="submit" form="doc-add-form" className="btn primary">
              {t("Add")}
            </button>
          </>
        }
      >
        <form id="doc-add-form" onSubmit={onAdd}>
          <div className="form-grid">
            <Field label={t("Document name")} required full htmlFor="docName">
              <input
                id="docName"
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              />
            </Field>
            <Field label={t("Type")} htmlFor="docType">
              <select
                id="docType"
                value={draft.type}
                onChange={(e) => setDraft((d) => ({ ...d, type: e.target.value }))}
              >
                {TYPES.map((tp) => (
                  <option key={tp} value={tp}>
                    {t(tp)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t("File (sample)")} htmlFor="docSize">
              <input
                id="docSize"
                value={draft.size}
                onChange={(e) => setDraft((d) => ({ ...d, size: e.target.value }))}
              />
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
            <DataRow label={t("Document Name")} value={selected.name} />
            <DataRow label={t("Tenant")} value={selected.tenant || "—"} />
            <DataRow label={t("Type")} value={t(selected.typeKey || selected.type)} />
            <DataRow label={t("Status")} value={<Badge status={selected.status} />} />
            <DataRow label={t("Uploaded on")} value={formatDate(selected.uploadedOn)} />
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
            <button type="submit" form="doc-edit-form" className="btn primary">
              {t("Save")}
            </button>
          </>
        }
      >
        <form id="doc-edit-form" onSubmit={onEdit}>
          <div className="form-grid">
            <Field label={t("Document name")} required full htmlFor="editName">
              <input
                id="editName"
                value={editDraft.name}
                onChange={(e) =>
                  setEditDraft((d) => ({ ...d, name: e.target.value }))
                }
              />
            </Field>
            <Field label={t("Type")} htmlFor="editType">
              <select
                id="editType"
                value={editDraft.type}
                onChange={(e) =>
                  setEditDraft((d) => ({ ...d, type: e.target.value }))
                }
              >
                {TYPES.map((tp) => (
                  <option key={tp} value={tp}>
                    {t(tp)}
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