import { NavLink } from "react-router-dom";
import { useI18n } from "../i18n-context.js";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/apply-for-rent", label: "ApplyForRent" },
  { to: "/my-application", label: "MyApplication" },
  { to: "/invoices", label: "Invoices" },
  { to: "/history", label: "History" },
  { to: "/documents", label: "Documents" },
  { to: "/requests", label: "Requests" },
  { to: "/notifications", label: "Notifications" },
];

export default function Sidebar({ open = false, onClose }) {
  const { t } = useI18n();

  return (
    <aside
      id="tenant-sidebar"
      className={open ? "admin-aside is-open" : "admin-aside"}
      aria-label={t("Tenant")}
    >
      <nav className="admin-nav" aria-label={t("Tenant")}>
        {NAV_ITEMS.map(({ to, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              isActive ? "nav-btn active" : "nav-btn"
            }
            onClick={onClose}
          >
            <span>{t(label)}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}