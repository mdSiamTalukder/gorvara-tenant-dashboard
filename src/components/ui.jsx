import { useEffect } from "react";
import { X, Inbox, Loader2, AlertCircle, RefreshCw } from "lucide-react";
import { useI18n } from "../i18n-context.js";
import { statusLabel, statusTone } from "../lib/mapping.js";

export function Card({ className = "", children, ...rest }) {
  return (
    <div className={`card ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function StatCard({ label, value, hint }) {
  return (
    <div className="card">
      <div className="muted">{label}</div>
      <div className="stat">{value}</div>
      {hint ? <div className="muted">{hint}</div> : null}
    </div>
  );
}

// Display-only statuses kept for legacy/sample labels; backend enums resolve
// through mapping.js (statusTone).
const STATUS_TONE = {
  Paid: "green",
  Active: "green",
  Approved: "green",
  Resolved: "green",
  Due: "amber",
  Pending: "amber",
  "In Progress": "blue",
  Overdue: "red",
  Rejected: "red",
  Open: "blue",
  Submitted: "blue",
  Sent: "blue",
  Unpaid: "red",
  Read: "blue",
};

export function Badge({ status, children }) {
  const { t } = useI18n();
  const tone = STATUS_TONE[status] ?? statusTone(status);
  return (
    <span className={`badge ${tone}`}>{children ?? t(statusLabel(status))}</span>
  );
}

export function LoadingState({ label = "Loading..." }) {
  const { t } = useI18n();
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <Loader2 size={22} className="spin" />
      <span className="muted">{t(label)}</span>
    </div>
  );
}

export function ErrorState({ error, onRetry, title = "Could not load data" }) {
  const { t } = useI18n();
  const message =
    (error && error.message) || t("Something went wrong. Please try again.");
  return (
    <div className="empty" role="alert">
      <div className="empty-icon" style={{ color: "#b42318" }}>
        <AlertCircle size={26} />
      </div>
      <p style={{ fontWeight: 700, color: "#28384c" }}>{t(title)}</p>
      <p style={{ marginTop: 6 }}>{message}</p>
      {onRetry ? (
        <div style={{ marginTop: 14 }}>
          <button type="button" className="btn ghost" onClick={onRetry}>
            <RefreshCw size={15} /> {t("Retry")}
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function EmptyState({ title, hint, action }) {
  const { t } = useI18n();
  return (
    <div className="empty">
      <div className="empty-icon">
        <Inbox size={26} />
      </div>
      <p style={{ fontWeight: 700, color: "#28384c" }}>{t(title)}</p>
      {hint ? <p style={{ marginTop: 6 }}>{t(hint)}</p> : null}
      {action ? <div style={{ marginTop: 14 }}>{action}</div> : null}
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer }) {
  const { t } = useI18n();

  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button
            type="button"
            className="icon-close"
            onClick={onClose}
            aria-label={t("Close")}
          >
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer ? <div className="modal-foot">{footer}</div> : null}
      </div>
    </div>
  );
}

export function Field({ label, required, error, full, children, htmlFor }) {
  const { t } = useI18n();
  return (
    <div className={`field ${full ? "full" : ""}`}>
      {label ? (
        <label htmlFor={htmlFor}>
          {label}
          {required ? <span className="req"> *</span> : null}
        </label>
      ) : null}
      {children}
      {error ? <span className="err">{t(error)}</span> : null}
    </div>
  );
}

export function PageHeader({ title, subtitle }) {
  const { t } = useI18n();
  return (
    <div style={{ marginBottom: 6 }}>
      <h1 className="page-title">{t(title)}</h1>
      {subtitle ? <div className="page-sub">{t(subtitle)}</div> : null}
    </div>
  );
}

export function DataRow({ label, value }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
        padding: "8px 0",
        borderBottom: "1px solid #eef2f7",
      }}
    >
      <span className="muted small">{label}</span>
      <span style={{ fontWeight: 650, fontSize: 13.5 }}>{value}</span>
    </div>
  );
}