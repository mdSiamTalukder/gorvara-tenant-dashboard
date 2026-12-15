import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { LogIn, Loader2 } from "lucide-react";
import { useI18n } from "../i18n-context.js";
import { useAuth } from "../lib/auth.jsx";
import { Card, Field, PageHeader } from "../components/ui.jsx";

export default function Login() {
  const { t } = useI18n();
  const { user, status, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from?.pathname || "/";

  if (status === "checking") {
    return (
      <div className="loading-state" role="status" aria-live="polite">
        <Loader2 size={22} className="spin" />
        <span className="muted">{t("Checking session...")}</span>
      </div>
    );
  }

  if (user) return <Navigate to={from} replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError(t("Please fill all required fields"));
      return;
    }
    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err?.message || t("Login failed"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        background: "linear-gradient(180deg, #f4f8fc 0%, #eaf1f8 100%)",
      }}
    >
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 18 }}>
          <img
            src="/gorvara-official-logo.png"
            alt="Gorvara.com"
            style={{ height: 44, marginBottom: 8 }}
          />
          <div className="muted">{t("Tenant sign in")}</div>
        </div>
        <Card>
          <PageHeader
            title="Welcome back"
            subtitle="Sign in with your Gorvara tenant account."
          />
          {error ? (
            <div className="notice" style={{ marginBottom: 12 }} role="alert">
              {error}
            </div>
          ) : null}
          <form onSubmit={onSubmit} noValidate>
            <div className="form-grid">
              <Field label={t("Email")} required full htmlFor="loginEmail">
                <input
                  id="loginEmail"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Field>
              <Field label={t("Password")} required full htmlFor="loginPassword">
                <input
                  id="loginPassword"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </Field>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn primary" disabled={submitting}>
                {submitting ? (
                  <Loader2 size={16} className="spin" />
                ) : (
                  <LogIn size={16} />
                )}{" "}
                {t("Sign in")}
              </button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
