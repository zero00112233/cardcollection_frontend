
import { useState } from "react";
import { Link, Outlet, Navigate } from "react-router-dom";
import { useAdminSession } from "../../api/Context/AdminSessionContext";
import AdminNavigation from "./AdminNavigation";

import "./AdminLayout.css";

function AdminLayout() {
  const {
    user,
    checking,
    isAdmin,
    logout,
    loggingOut,
    logoutError,
  } = useAdminSession();

  const [menuOpen, setMenuOpen] = useState(false);

  if (checking) {
    return (
      <div className="admin-login-page">
        <div className="spinner-border" role="status" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  
  return (
    <div className="admin-shell">

      {/* Fejléc */}

      <header className="admin-shell-header">

        <button
          type="button"
          className="admin-menu-toggle"
         aria-label={
  menuOpen
    ? "Navigáció bezárása"
    : "Navigáció megnyitása"
}
          aria-expanded={menuOpen}
          aria-controls="admin-sidebar"
          onClick={() => setMenuOpen(previous => !previous)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <Link
          to="/admin"
          className="admin-shell-brand"
          onClick={() => setMenuOpen(false)}
        >
          <span
            className="admin-brand-symbol"
            aria-hidden="true"
          >
            ♠
          </span>

          <div>
            <span className="admin-brand-title">
              Kártyagyűjtemény
            </span>

            <span className="admin-brand-subtitle">
              Adminisztráció
            </span>
          </div>
        </Link>

        <div className="admin-header-actions">

          <div className="admin-header-user">
            <span>{user.name}</span>
            <small>Adminisztrátor</small>
          </div>

          <button
            type="button"
            className="admin-logout-button"
            onClick={logout}
            disabled={loggingOut}
          >
            {loggingOut
              ? "Kilépés..."
              : "Kijelentkezés"}
          </button>

        </div>

      </header>

      <div className="admin-shell-body">

        {/* Oldalsó navigáció */}

        <aside
          id="admin-sidebar"
          className={`admin-sidebar ${
            menuOpen ? "is-open" : ""
          }`}
        >

          <AdminNavigation
            onNavigate={() => setMenuOpen(false)}
          />

          <div className="admin-sidebar-footer">

            <Link
              to="/"
              className="admin-nav-link"
              onClick={() => setMenuOpen(false)}
            >
              <span aria-hidden="true">↗</span>
              Nyilvános weboldal
            </Link>

          </div>

        </aside>

        {/* Központi tartalom */}

        <main className="admin-main-content">

          {logoutError && (
            <div
              className="admin-shell-error"
              role="alert"
            >
              {logoutError}
            </div>
          )}

          <Outlet />

        </main>

      </div>

    </div>
  );
}

export default AdminLayout;
