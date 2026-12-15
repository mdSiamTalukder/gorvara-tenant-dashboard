import { useNavigate } from "react-router-dom";
import { useI18n } from "../i18n-context.js";
import { useAuth } from "../lib/auth.jsx";
import { useApi } from "../lib/useApi.js";
import { taka, formatDate } from "../lib/format.js";
import { Card, StatCard, Badge, LoadingState, ErrorState, EmptyState } from "../components/ui.jsx";
const QUICK_ACTIONS = [
  { label: "ApplyForRent", to: "/apply-for-rent" },
  { label: "MyApplication", to: "/my-application" },
  { label: "Invoices", to: "/invoices" },
  { label: "History", to: "/history" },
  { label: "Documents", to: "/documents" },
  { label: "Requests", to: "/requests" },
  { label: "Notifications", to: "/notifications" },
];

export default function Dashboard() {
  const { t } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useApi("/api/tenant/dashboard");

  const summary = data?.summary;
  const pendingRequests = data?.pendingRequests ?? [];
  const openInvoices = data?.openInvoices ?? [];

  return (
    <div>
      <h1 className="page-title">
        {t("Welcome")}, {user?.name || user?.email || ""}
      </h1>
      <div className="muted" style={{ marginBottom: 15 }}>
        {t("Here is a summary of your tenancy with Gorvara.")}
      </div>

      {loading ? <LoadingState /> : null}
      {error ? <ErrorState error={error} onRetry={reload} /> : null}

      {!loading && !error && data ? (
        <>
          <div className="grid-kpis">
            <StatCard
              label={t("Total paid")}
              value={taka(summary?.totalPaid ?? 0)}
            />
            <StatCard
              label={t("Outstanding")}
              value={taka(summary?.outstandingAmount ?? 0)}
            />
            <StatCard
              label={t("Open invoices")}
              value={summary?.openInvoiceCount ?? 0}
            />
            <StatCard
              label={t("Documents")}
              value={summary?.documentCount ?? 0}
            />
          </div>

          <div className="two">
            <Card>
              <h2>{t("Quick actions")}</h2>
              <div className="listlinks">
                {QUICK_ACTIONS.map(({ label, to }) => (
                  <button type="button" key={label} onClick={() => navigate(to)}>
                    <span className="qa-label">{t(label)}</span>
                    <span className="qa-arrow" aria-hidden="true">→</span>
                  </button>
                ))}
              </div>
            </Card>
            <Card>
              <h2>{t("Recent activity")}</h2>
              {pendingRequests.length === 0 && openInvoices.length === 0 ? (
                <EmptyState title="No records" />
              ) : (
                <>
                  {openInvoices.slice(0, 4).map((inv) => (
                    <p
                      className="small"
                      key={`inv-${inv.id}`}
                      style={{ padding: "6px 0" }}
                    >
                      • {t("Invoice")} {inv.invoiceNumber || inv.title} —{" "}
                      <span className="muted">{taka(inv.outstandingAmount)}</span>{" "}
                      <Badge status={inv.status} />
                    </p>
                  ))}
                  {pendingRequests.slice(0, 4).map((req) => (
                    <p
                      className="small"
                      key={`req-${req.id}`}
                      style={{ padding: "6px 0" }}
                    >
                      • {req.subject}{" "}
                      <span className="muted">{formatDate(req.createdAt)}</span>{" "}
                      <Badge status={req.status} />
                    </p>
                  ))}
                </>
              )}
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
