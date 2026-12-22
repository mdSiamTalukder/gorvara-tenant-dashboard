import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { LogIn, Loader2, UserPlus, Eye, EyeOff } from "lucide-react";
import { useI18n } from "../i18n-context.js";
import { useAuth } from "../lib/auth.jsx";
import { useToast } from "../lib/toast.jsx";
import { Card, Field, PageHeader } from "../components/ui.jsx";

export default function Login() {
  const { t } = useI18n();
  const { user, status, login, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [loginShowPassword, setLoginShowPassword] = useState(false);
  const [regShowPassword, setRegShowPassword] = useState(false);
  const [confirmShowPassword, setConfirmShowPassword] = useState(false);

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

  function validatePassword(value) {
    if (value.length < 8) return t("Password must be at least 8 characters");
    if (!/[A-Z]/.test(value)) return t("Password must contain an uppercase letter");
    if (!/[a-z]/.test(value)) return t("Password must contain a lowercase letter");
    if (!/[0-9]/.test(value)) return t("Password must contain a number");
    if (!/[^A-Za-z0-9]/.test(value)) return t("Password must contain a special character");
    return null;
  }

  const linkStyle = {
    background: "none",
    border: "none",
    color: "#087e71",
    cursor: "pointer",
    font: "inherit",
    fontSize: "13px",
    padding: 0,
    textDecoration: "underline",
  };

  async function onLoginSubmit(e) {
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

  async function onRegisterSubmit(e) {
    e.preventDefault();
    setError(null);
    if (!fullName.trim() || !regEmail.trim() || !phone.trim() || !regPassword || !confirmPassword) {
      setError(t("Please fill all required fields"));
      return;
    }
    const pwError = validatePassword(regPassword);
    if (pwError) {
      setError(pwError);
      return;
    }
    if (regPassword !== confirmPassword) {
      setError(t("Password and confirm password do not match"));
      return;
    }
    setSubmitting(true);
    try {
      await register({
        fullName: fullName.trim(),
        email: regEmail.trim(),
        phone: phone.trim(),
        password: regPassword,
      });
      toast(t("Registration successful. Please sign in."), "success");
      setEmail(regEmail);
      setMode("login");
    } catch (err) {
      setError(err?.message || t("Registration failed"));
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
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            <button
              type="button"
              className={`btn ${mode === "login" ? "primary" : "ghost"}`}
              onClick={() => setMode("login")}
            >
              <LogIn size={16} /> {t("Sign in")}
            </button>
            <button
              type="button"
              className={`btn ${mode === "register" ? "primary" : "ghost"}`}
              onClick={() => setMode("register")}
            >
              <UserPlus size={16} /> {t("Create account")}
            </button>
          </div>
          {mode === "register" ? (
            <PageHeader
              title="Create account"
              subtitle="Join Gorvara as a tenant."
            />
          ) : (
            <PageHeader
              title="Welcome back"
              subtitle="Sign in with your Gorvara tenant account."
            />
          )}
          {error ? (
            <div className="notice" style={{ marginBottom: 12 }} role="alert">
              {error}
            </div>
          ) : null}
          <form onSubmit={mode === "register" ? onRegisterSubmit : onLoginSubmit} noValidate>
            <div className="form-grid">
              {mode === "register" ? (
                <>
                  <Field label={t("Full name")} required full htmlFor="regFullName">
                    <input
                      id="regFullName"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </Field>
                  <Field label={t("Email")} required full htmlFor="regEmail">
                    <input
                      id="regEmail"
                      type="email"
                      autoComplete="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                    />
                  </Field>
                  <Field label={t("Phone number")} required full htmlFor="regPhone">
                    <input
                      id="regPhone"
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </Field>
                </>
              ) : (
                <Field label={t("Email")} required full htmlFor="loginEmail">
                  <input
                    id="loginEmail"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </Field>
              )}
              {mode !== "register" ? (
                <Field label={t("Password")} required full htmlFor="loginPassword">
                  <div style={{ position: "relative", width: "100%" }}>
                    <input
                      id="loginPassword"
                      type={loginShowPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={{ paddingRight: 36 }}
                    />
                    <button
                      type="button"
                      onClick={() => setLoginShowPassword((prev) => !prev)}
                      aria-label={loginShowPassword ? t("Hide password") : t("Show password")}
                      style={{
                        position: "absolute",
                        right: 10,
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        padding: 0,
                        color: "#667b91",
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      {loginShowPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </Field>
              ) : null}
              {mode === "register" ? (
                <>
                  <Field label={t("Password")} required full htmlFor="regPassword">
                    <div style={{ position: "relative", width: "100%" }}>
                      <input
                        id="regPassword"
                        type={regShowPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        style={{ paddingRight: 36 }}
                      />
                      <button
                        type="button"
                        onClick={() => setRegShowPassword((prev) => !prev)}
                        aria-label={regShowPassword ? t("Hide password") : t("Show password")}
                        style={{
                          position: "absolute",
                          right: 10,
                          top: "50%",
                          transform: "translateY(-50%)",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          padding: 0,
                          color: "#667b91",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        {regShowPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </Field>
                  <Field label={t("Confirm password")} required full htmlFor="regConfirmPassword">
                    <div style={{ position: "relative", width: "100%" }}>
                      <input
                        id="regConfirmPassword"
                        type={confirmShowPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        style={{ paddingRight: 36 }}
                      />
                      <button
                        type="button"
                        onClick={() => setConfirmShowPassword((prev) => !prev)}
                        aria-label={confirmShowPassword ? t("Hide password") : t("Show password")}
                        style={{
                          position: "absolute",
                          right: 10,
                          top: "50%",
                          transform: "translateY(-50%)",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          padding: 0,
                          color: "#667b91",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        {confirmShowPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </Field>
                </>
              ) : null}
            </div>
            <div className="form-actions">
              <button type="submit" className="btn primary" disabled={submitting}>
                {submitting ? (
                  <Loader2 size={16} className="spin" />
                ) : (
                  mode === "register" ? <UserPlus size={16} /> : <LogIn size={16} />
                )}{" "}
                {mode === "register" ? t("Create account") : t("Sign in")}
              </button>
            </div>
          </form>
          <div style={{ marginTop: 14, textAlign: "center" }}>
            {mode === "login" ? (
              <>
                {t("Don't have an account?")} <button type="button" className="link-btn" onClick={() => setMode("register")} style={linkStyle}>{t("Create account")}</button>
              </>
            ) : (
              <>
                {t("Already have an account?")} <button type="button" className="link-btn" onClick={() => setMode("login")} style={linkStyle}>{t("Sign in")}</button>
              </>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
