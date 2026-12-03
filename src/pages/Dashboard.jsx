import { useNavigate } from "react-router-dom";
import { useI18n } from "../i18n-context.js";
import { useLocalStorage } from "../lib/useLocalStorage.js";
import { KEYS } from "../lib/storageKeys.js";
import { taka, formatDate } from "../lib/format.js";
import { INVOICES, TENANT } from "../data/sampleData.js";
import { Card, StatCard } from "../components/ui.jsx";

const QUICK_ACTIONS = [
  { label: "ApplyForRent", to: "/apply-for-rent" },
  { label: "MyApplication", to: "/my-application" },
  { label: "Invoices", to: "/invoices" },
  { label: "History", to: "/history" },
  { label: "Documents", to: "/documents" },
  { label: "Requests", to: "/requests" },
  { label: "Notifications", to: "/notifications" },
];

const RECENT = [{ action: "sample account initialized", date: "2026-10-16" }];

export default function Dashboard() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [invoices] = useLocalStorage(KEYS.invoices, INVOICES);

  const october = invoices.find((i) => i.id === "INV-2026-10") ?? invoices[0];
  const due = october?.due ?? 0;

  return (
    <div>
      <h1 className="page-title">{t("Welcome, Fatema Akter")}</h1>
      <div className="muted" style={{ marginBottom: 15 }}>
        {t("All data is for demonstration. Live payments are disabled.")}
      </div>

      <div className="grid-kpis">
        <StatCard label={t("October invoice")} value={taka(october?.total ?? 20000)} />
        <StatCard label={t("Paid")} value={taka(october?.paid ?? 12000)} />
        <StatCard label={t("Due")} value={taka(due)} />
        <StatCard label={t("Documents")} value={TENANT.documents} />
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
          {RECENT.map((a) => (
            <p className="small" key={a.date + a.action} style={{ padding: "6px 0" }}>
              • {t(a.action)} <span className="muted">{formatDate(a.date)}</span>
            </p>
          ))}
        </Card>
      </div>
    </div>
  );
}