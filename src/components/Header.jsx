import { useEffect, useRef, useState } from "react";
import { useI18n } from "../i18n-context.js";
import { useToast } from "../lib/toast.jsx";
import { resetDemoData } from "../lib/storageKeys.js";

const LANG_OPTIONS = [
  { value: "en", label: "English" },
  { value: "bn", label: "বাংলা" },
];

export default function Header({ navOpen = false, onMenuToggle }) {
  const { t, lang, setLang } = useI18n();
  const toast = useToast();
  const [langOpen, setLangOpen] = useState(false);
  const langWrapRef = useRef(null);

  useEffect(() => {
    if (!langOpen) return;
    function onDocPointer(event) {
      if (langWrapRef.current && !langWrapRef.current.contains(event.target)) {
        setLangOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocPointer);
    document.addEventListener("click", onDocPointer);
    return () => {
      document.removeEventListener("mousedown", onDocPointer);
      document.removeEventListener("click", onDocPointer);
    };
  }, [langOpen]);

  const activeLabel = lang === "en" ? "English" : "বাংলা";

  function selectLang(value) {
    setLang(value);
    setLangOpen(false);
  }

  function onReset() {
    resetDemoData();
    toast(t("Demo data reset"));
    window.setTimeout(() => window.location.reload(), 400);
  }

  return (
    <header className="admin-header">
      <div className="admin-header-start">
        <button
          type="button"
          className="menu-toggle"
          onClick={onMenuToggle}
          aria-label={t("Menu")}
          aria-expanded={navOpen}
          aria-controls="tenant-sidebar"
        >
          <span className="menu-toggle-bars" aria-hidden="true" />
        </button>
        <strong className="admin-brand">
          <img
            className="admin-logo"
            src="/gorvara-official-logo.png"
            alt="Gorvara.com"
          />
          <span className="admin-headline">{t("Property Management CRM")}</span>
        </strong>
      </div>
      <div className="admin-toolbar">
        <span className="tag">{t("PREVIEW • LIVE PAYMENTS OFF")}</span>
        <select
          className="role-select"
          defaultValue="tenant"
          aria-label={t("Role")}
        >
          <option value="landlord">{t("Landlord")}</option>
          <option value="tenant">{t("Tenant")}</option>
          <option value="staff">{t("Staff")}</option>
          <option value="admin">{t("Super Admin")}</option>
        </select>
        <div
          ref={langWrapRef}
          className="lang-wrap"
          style={{ position: "relative", display: "inline-flex" }}
        >
          <button
            type="button"
            className="btn alt"
            onClick={() => setLangOpen((open) => !open)}
            aria-haspopup="listbox"
            aria-expanded={langOpen}
            aria-label={t("Language")}
          >
            {activeLabel}
          </button>
          {langOpen && (
            <div
              role="listbox"
              aria-label={t("Language")}
              style={{
                position: "absolute",
                top: "calc(100% + 4px)",
                right: 0,
                zIndex: 50,
                minWidth: "120px",
                background: "#fff",
                border: "1px solid #d4dfeb",
                borderRadius: "9px",
                padding: "4px",
                boxShadow: "0 8px 24px rgba(16, 43, 70, 0.18)",
              }}
            >
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={lang === opt.value}
                  onClick={() => selectLang(opt.value)}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    border: "none",
                    background: lang === opt.value ? "#f0f5fa" : "transparent",
                    color: "#19334e",
                    font: "inherit",
                    fontSize: "13px",
                    fontWeight: lang === opt.value ? 650 : 400,
                    padding: "9px 10px",
                    borderRadius: "7px",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <button type="button" className="btn alt" onClick={onReset}>
          {t("Reset Sample Data")}
        </button>
      </div>
    </header>
  );
}