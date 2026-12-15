import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
  Navigate,
  useLocation,
} from "react-router-dom";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import { ToastProvider } from "./lib/toast.jsx";
import { AuthProvider, useAuth } from "./lib/auth.jsx";
import { LoadingState } from "./components/ui.jsx";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ApplyForRent from "./pages/ApplyForRent";
import MyApplication from "./pages/MyApplication";
import Invoices from "./pages/Invoices";
import History from "./pages/History";
import Documents from "./pages/Documents";
import Requests from "./pages/Requests";
import Notifications from "./pages/Notifications";

function RequireAuth({ children }) {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === "checking") {
    return (
      <div style={{ padding: 40 }}>
        <LoadingState label="Checking session..." />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}

function TenantLayout() {
  const [navOpen, setNavOpen] = useState(false);
  const location = useLocation();
  const [prevPath, setPrevPath] = useState(location.pathname);

  if (prevPath !== location.pathname) {
    setPrevPath(location.pathname);
    if (navOpen) setNavOpen(false);
  }

  useEffect(() => {
    if (!navOpen) return;
    function onKey(event) {
      if (event.key === "Escape") setNavOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [navOpen]);

  useEffect(() => {
    document.body.style.overflow = navOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [navOpen]);

  return (
    <div className="admin-root">
      <Header
        navOpen={navOpen}
        onMenuToggle={() => setNavOpen((open) => !open)}
      />
      <div className="shell">
        <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />
        <main className="admin-main">
          <Outlet />
        </main>
      </div>
      {navOpen && (
        <div
          className="nav-backdrop"
          onClick={() => setNavOpen(false)}
          aria-hidden="true"
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<RequireAuth><TenantLayout /></RequireAuth>}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/apply-for-rent" element={<ApplyForRent />} />
              <Route path="/my-application" element={<MyApplication />} />
              <Route path="/invoices" element={<Invoices />} />
              <Route path="/history" element={<History />} />
              <Route path="/documents" element={<Documents />} />
              <Route path="/requests" element={<Requests />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
