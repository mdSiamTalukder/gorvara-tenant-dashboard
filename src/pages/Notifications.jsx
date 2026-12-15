import { useMemo, useState } from "react";
import { Search, Printer, Download, Eye, CheckCheck, Loader2 } from "lucide-react";
import { useI18n } from "../i18n-context.js";
import { useToast } from "../lib/toast.jsx";
import { apiRequest } from "../lib/api.js";
import { useApi } from "../lib/useApi.js";
import { formatDate } from "../lib/mapping.js";
import {
  Card,
  Badge,
  EmptyState,
  LoadingState,
  ErrorState,
  Modal,
  DataRow,
} from "../components/ui.jsx";

export default function Notifications() {
  const { t } = useI18n();
  const toast = useToast();
  const { data, loading, error, reload } = useApi("/api/tenant/notifications");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [markingId, setMarkingId] = useState(null);

  const notifications = useMemo(() => data?.notifications ?? [], [data]);
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notifications;
    return notifications.filter(
      (n) =>
        (n.title || "").toLowerCase().includes(q) ||
        (n.message || "").toLowerCase().includes(q)
    );
  }, [notifications, query]);

  async function markRead(notification) {
    if (notification.isRead) return;
    setMarkingId(notification.id);
    try {
      await apiRequest(
        `/api/tenant/notifications/${encodeURIComponent(notification.id)}/read`,
        { method: "PATCH" }
      );
      toast(t("Mark as read"));
      if (selected && selected.id === notification.id) {
        setSelected({ ...notification, isRead: true });
      }
      reload();
    } catch (err) {
      toast(err?.message || t("Something went wrong. Please try again."), "error");
    } finally {
      setMarkingId(null);
    }
  }

  function onExport() {
    const header = ["Title", "Status", "Date"];
    const rows = filtered.map((n) => [
      n.title,
      n.isRead ? "Read" : "Unread",
      formatDate(n.createdAt),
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
            {t("Stay updated with your tenancy activity.")}
          </div>
        </div>
        {unreadCount > 0 ? (
          <span className="tag">{unreadCount} {t("Unread")}</span>
        ) : null}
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
          <EmptyState title="No notifications" />
        ) : null}

        {!loading && !error && filtered.length > 0 ? (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>{t("Title")}</th>
                  <th>{t("Status")}</th>
                  <th>{t("Date")}</th>
                  <th>{t("Action")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((n) => (
                  <tr key={n.id}>
                    <td style={{ fontWeight: 650 }}>{n.title}</td>
                    <td>
                      <Badge status={n.isRead ? "Read" : "Unread"}>
                        {t(n.isRead ? "Read" : "Unread")}
                      </Badge>
                    </td>
                    <td>{formatDate(n.createdAt)}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="btn ghost sm"
                          onClick={() => setSelected(n)}
                        >
                          <Eye size={14} /> {t("View")}
                        </button>
                        {!n.isRead ? (
                          <button
                            type="button"
                            className="btn ghost sm"
                            disabled={markingId === n.id}
                            onClick={() => markRead(n)}
                          >
                            {markingId === n.id ? (
                              <Loader2 size={14} className="spin" />
                            ) : (
                              <CheckCheck size={14} />
                            )}{" "}
                            {t("Mark as read")}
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
            {selected && !selected.isRead ? (
              <button
                type="button"
                className="btn primary"
                disabled={markingId === selected.id}
                onClick={() => markRead(selected)}
              >
                {markingId === selected.id ? (
                  <Loader2 size={16} className="spin" />
                ) : (
                  <CheckCheck size={16} />
                )}{" "}
                {t("Mark as read")}
              </button>
            ) : null}
          </>
        }
      >
        {selected ? (
          <div>
            <DataRow label={t("Title")} value={selected.title} />
            <DataRow
              label={t("Status")}
              value={
                <Badge status={selected.isRead ? "Read" : "Unread"}>
                  {t(selected.isRead ? "Read" : "Unread")}
                </Badge>
              }
            />
            <DataRow label={t("Date")} value={formatDate(selected.createdAt)} />
            <DataRow
              label={t("Last updated")}
              value={formatDate(selected.updatedAt)}
            />
            {selected.message ? (
              <p style={{ marginTop: 12, fontSize: 13.5 }}>{selected.message}</p>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
