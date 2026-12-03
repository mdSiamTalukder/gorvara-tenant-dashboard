import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, Trash2, Search, ClipboardList } from "lucide-react";
import { useI18n } from "../i18n-context.js";
import { useToast } from "../lib/toast.jsx";
import { useLocalStorage } from "../lib/useLocalStorage.js";
import { KEYS } from "../lib/storageKeys.js";
import { taka, formatDate } from "../lib/format.js";
import {
  PageHeader,
  Card,
  Badge,
  EmptyState,
  Modal,
  DataRow,
} from "../components/ui.jsx";

export default function MyApplication() {
  const { t } = useI18n();
  const toast = useToast();
  const navigate = useNavigate();
  const [applications, setApplications] = useLocalStorage(KEYS.applications, []);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [selected, setSelected] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return applications.filter((a) => {
      const matchStatus = status === "All" || a.status === status;
      const matchQuery =
        !q ||
        a.id.toLowerCase().includes(q) ||
        a.applicant.toLowerCase().includes(q) ||
        a.property.toLowerCase().includes(q) ||
        a.unit.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [applications, query, status]);

  function onDelete(id) {
    setApplications((list) => list.filter((a) => a.id !== id));
    setConfirmDel(null);
    setSelected(null);
    toast(t("Record deleted"));
  }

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
            <option value="All">{t("All")}</option>
            <option value="Submitted">{t("Submitted")}</option>
            <option value="Approved">{t("Approved")}</option>
            <option value="Rejected">{t("Rejected")}</option>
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

        {filtered.length === 0 ? (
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
        ) : (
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
                      {a.applicant}
                      <div className="small muted">{a.phone}</div>
                    </td>
                    <td>
                      {a.property}
                      <div className="small muted">
                        {t("Unit")} {a.unit} · {taka(a.rent)}
                      </div>
                    </td>
                    <td>{formatDate(a.submittedOn)}</td>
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
                        <button
                          type="button"
                          className="btn danger sm"
                          onClick={() => setConfirmDel(a)}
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
          </>
        }
      >
        {selected ? (
          <div>
            <DataRow label={t("Status")} value={<Badge status={selected.status} />} />
            <DataRow label={t("Full name")} value={selected.applicant} />
            <DataRow label={t("Phone number")} value={selected.phone || "—"} />
            <DataRow label={t("Email")} value={selected.email || "—"} />
            <DataRow label={t("Property")} value={selected.property} />
            <DataRow label={t("Unit")} value={selected.unit} />
            <DataRow label={t("Amount")} value={taka(selected.rent)} />
            <DataRow label={t("Submitted on")} value={formatDate(selected.submittedOn)} />
          </div>
        ) : null}
      </Modal>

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