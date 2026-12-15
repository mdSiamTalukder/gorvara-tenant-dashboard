import { useMemo, useState } from "react";
import { Search, Printer, Download, Eye, ExternalLink } from "lucide-react";
import { useI18n } from "../i18n-context.js";
import { useApi } from "../lib/useApi.js";
import { formatDate, formatFileSize } from "../lib/mapping.js";
import {
  Card,
  Badge,
  EmptyState,
  LoadingState,
  ErrorState,
  Modal,
  DataRow,
} from "../components/ui.jsx";

function fileExt(doc) {
  const fromName = (doc.name || "").split(".").pop();
  if (fromName && fromName !== doc.name && fromName.length <= 5) {
    return fromName.toUpperCase();
  }
  const fromUrl = (doc.fileUrl || "").split(".").pop()?.split("?")[0];
  if (fromUrl && fromUrl.length <= 5) return fromUrl.toUpperCase();
  return (doc.mimeType || "").split("/").pop()?.toUpperCase() || "FILE";
}

export default function Documents() {
  const { t } = useI18n();
  const { data, loading, error, reload } = useApi("/api/tenant/documents");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);

  const documents = useMemo(() => data?.documents ?? [], [data]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return documents;
    return documents.filter(
      (d) =>
        (d.name || "").toLowerCase().includes(q) ||
        (d.mimeType || "").toLowerCase().includes(q)
    );
  }, [documents, query]);

  function onExport() {
    const header = ["Document Name", "Type", "Size", "Uploaded on"];
    const rows = filtered.map((d) => [
      d.name,
      fileExt(d),
      formatFileSize(d.fileSize),
      formatDate(d.createdAt),
    ]);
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
          <div className="page-sub">{t("Manage your tenancy documents.")}</div>
        </div>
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
            />
          </div>
          <button type="button" className="btn ghost" onClick={onExport}>
            <Download size={15} /> {t("Export CSV")}
          </button>
          <button type="button" className="btn ghost" onClick={() => window.print()}>
            <Printer size={15} /> {t("Print")}
          </button>
        </div>

        {loading ? <LoadingState /> : null}
        {error ? <ErrorState error={error} onRetry={reload} /> : null}

        {!loading && !error && filtered.length === 0 ? (
          <EmptyState title="No documents found" />
        ) : null}

        {!loading && !error && filtered.length > 0 ? (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>{t("Document Name")}</th>
                  <th>{t("Type")}</th>
                  <th>{t("Size")}</th>
                  <th>{t("Uploaded on")}</th>
                  <th>{t("Action")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((d) => (
                  <tr key={d.id}>
                    <td style={{ fontWeight: 650 }}>{d.name}</td>
                    <td>
                      <Badge status="Active">{fileExt(d)}</Badge>
                    </td>
                    <td className="small muted">{formatFileSize(d.fileSize)}</td>
                    <td>{formatDate(d.createdAt)}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="btn ghost sm"
                          onClick={() => setSelected(d)}
                        >
                          <Eye size={14} /> {t("View")}
                        </button>
                        {d.fileUrl ? (
                          <a
                            className="btn ghost sm"
                            href={d.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <ExternalLink size={14} /> {t("Open")}
                          </a>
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

      {/* View modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={t("View")}
        footer={
          <>
            <button
              type="button"
              className="btn ghost"
              onClick={() => setSelected(null)}
            >
              {t("Close")}
            </button>
            {selected?.fileUrl ? (
              <a
                className="btn primary"
                href={selected.fileUrl}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink size={16} /> {t("Open")}
              </a>
            ) : null}
          </>
        }
      >
        {selected ? (
          <div>
            <DataRow label={t("Document Name")} value={selected.name} />
            <DataRow label={t("Type")} value={fileExt(selected)} />
            <DataRow
              label={t("MIME type")}
              value={selected.mimeType || "—"}
            />
            <DataRow label={t("Size")} value={formatFileSize(selected.fileSize)} />
            <DataRow
              label={t("Uploaded on")}
              value={formatDate(selected.createdAt)}
            />
            <DataRow
              label={t("Last updated")}
              value={formatDate(selected.updatedAt)}
            />
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
