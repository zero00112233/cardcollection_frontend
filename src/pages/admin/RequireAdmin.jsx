
import { Navigate, Outlet, Link } from "react-router-dom";
import { useAdminSession } from "../../api/Context/AdminSessionContext";

import "./AdminLoginPage.css";

function RequireAdmin() {
  const {
    user,
    checking,
    sessionError,
    isAdmin,
    reloadSession,
  } = useAdminSession();

  // Munkamenet ellenőrzése

  if (checking) {
    return (
      <main className="admin-login-page">
        <section className="admin-login-card">
          <div className="admin-login-result" role="status">

            <div className="spinner-border" />

            <p>Munkamenet ellenőrzése...</p>

          </div>
        </section>
      </main>
    );
  }

  // Kapcsolati vagy szerverhiba

  if (sessionError) {
    return (
      <main className="admin-login-page">
        <section className="admin-login-card">
          <div className="admin-login-result">

            <h2>Kapcsolati hiba</h2>

            <p role="alert">{sessionError}</p>

            <button
              type="button"
              className="btn btn-collection admin-login-submit"
              onClick={reloadSession}
            >
              Újrapróbálkozás
            </button>

          </div>
        </section>
      </main>
    );
  }

  // Nincs bejelentkezve

  if (!user) {
    return (
      <Navigate
        to="/admin/login"
        replace
      />
    );
  }

  // Nem adminisztrátor

  if (!isAdmin) {
    return (
      <main className="admin-login-page">
        <section className="admin-login-card">
          <div className="admin-login-result">

            <h2>Hozzáférés megtagadva</h2>

            <p role="alert">
              Az oldal megtekintéséhez
              adminisztrátori jogosultság szükséges.
            </p>

            <Link
              to="/admin/login"
              className="btn btn-collection admin-login-submit"
            >
              Vissza a belépési oldalra
            </Link>

          </div>
        </section>
      </main>
    );
  }

  // Engedélyezett hozzáférés

  return <Outlet />;
}

export default RequireAdmin;
