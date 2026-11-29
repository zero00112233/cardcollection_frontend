
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import MyAxios from "../../api/MyAxios";
import { useAdminSession } from "../../api/Context/AdminSessionContext";
import "./AdminLoginPage.css";

/* =========================================
   Hibaüzenetek kezelése
   ========================================= */

function getLoginError(error) {
  const status = error.response?.status;

  switch (status) {
    case 401:
    case 422:
      return "Hibás e-mail-cím vagy jelszó.";

    case 403:
      return "Nincs megfelelő jogosultságod.";

    case 419:
      return "A munkamenet lejárt. Próbáld meg újra.";

    case 429:
      return "Túl sok bejelentkezési kísérlet. Próbáld meg később.";

    default:
      return "A bejelentkezés nem sikerült. Ellenőrizd a kapcsolatot.";
  }
}

function AdminLoginPage() {

  /* Állapotváltozók */

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

const {
  user,
  checking,
  sessionError,
  sessionNotice,
  setUser,
  logout,
  loggingOut,
  logoutError,
} = useAdminSession();

const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  /* =====================================
     Meglévő munkamenet ellenőrzése
     ===================================== */

 

 

  /* =====================================
     Bejelentkezés
     ===================================== */

  const handleLogin = async (event) => {
    event.preventDefault();

    if (busy || checking || user) return;

    setBusy(true);
    setError("");

    let loginCompleted = false;

    try {

      // CSRF-védelem előkészítése

      await MyAxios.get("/sanctum/csrf-cookie", {
        timeout: 15000,
      });

      // Bejelentkezés

      await MyAxios.post("/login", {
        email: email.trim().toLowerCase(),
        password,
        remember: false,
      }, {
        timeout: 15000,
      });

      loginCompleted = true;

      // Felhasználói adatok lekérése

      const { data } = await MyAxios.get(
        "/api/user",
        { timeout: 15000 }
      );

      if (data?.id == null) {
        throw new Error("Érvénytelen felhasználói adat.");
      }

      setUser(data);
      if (data.is_admin === true) {
  navigate("/admin", { replace: true });
}

    } catch (error) {

      setError(
        loginCompleted
          ? "A bejelentkezés utáni jogosultság-ellenőrzés nem sikerült. Frissítsd az oldalt."
          : getLoginError(error)
      );

    } finally {

      setPassword("");
      setShowPassword(false);
      setBusy(false);

    }
  };

  /* =====================================
     Ideiglenes kijelentkezés a teszthez
     ===================================== */

 const handleLogout = async () => {
  setError("");

  const success = await logout();

  if (success) {
    setEmail("");
    setPassword("");
    setShowPassword(false);
  }
};
  /* =====================================
     Felület megjelenítése
     ===================================== */

  return (
    <main className="admin-login-page">

      <section
        className="admin-login-card"
        aria-labelledby="admin-login-title"
      >

        {/* Fejléc */}

        <header className="admin-login-header">

          <div
            className="admin-login-symbols"
            aria-hidden="true"
          >
            ♠ ♥ ♣ ♦
          </div>

          <p className="admin-login-eyebrow">
            Kártyagyűjtemény
          </p>

          <h1 id="admin-login-title">
            Adminisztrátori belépés
          </h1>

          <div
            className="admin-login-ornament"
            aria-hidden="true"
          >
            <span />
            <span>♦</span>
            <span />
          </div>

          <p className="admin-login-subtitle">
            A gyűjtemény kezelőfelülete
          </p>

        </header>

        {/* Hibaüzenet */}

  {(error || sessionError || logoutError || sessionNotice) && (
  <div
    className="admin-login-error"
    role="alert"
  >
    {error || sessionError || logoutError || sessionNotice}
  </div>
)}

        {checking ? (

          <div
            className="admin-login-result"
            role="status"
          >
            <div className="spinner-border" />
            <p>Munkamenet ellenőrzése...</p>
          </div>

        ) : user ? (

          /* Bejelentkezett felhasználó */

          <div className="admin-login-result">

            {user.is_admin === true ? (

              <div role="status">

                <div
                  className="admin-login-success-symbol"
                  aria-hidden="true"
                >
                  ✓
                </div>

                <h2>Sikeres bejelentkezés</h2>

                <p>Üdvözöllek, {user.name}!</p>

                <p>
                  Adminisztrátori jogosultságod
                  ellenőrzése sikeres.
                </p>
                <Link
  to="/admin"
  className="btn btn-collection admin-login-submit"
>
  Adminisztráció megnyitása
</Link>

              </div>

              

            ) : (

              <div role="alert">
                <h2>Hozzáférés megtagadva</h2>
                <p>
                  Ez a fiók nem rendelkezik
                  adminisztrátori jogosultsággal.
                </p>
              </div>

            )}

           <button
  type="button"
  className="btn btn-collection admin-login-submit"
  onClick={handleLogout}
  disabled={busy || loggingOut}
>
  {loggingOut
    ? "Kijelentkezés..."
    : "Kijelentkezés"}
</button>

          </div>

        ) : (

          /* Bejelentkezési űrlap */

          <form
            className="admin-login-form"
            onSubmit={handleLogin}
          >

            {/* E-mail-cím */}

            <div className="admin-login-field">

              <label htmlFor="admin-email">
                E-mail-cím
              </label>

              <input
                id="admin-email"
                className="admin-login-input"
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="Add meg az e-mail-címed"
                autoComplete="username"
                required
                disabled={busy}
              />

            </div>

            {/* Jelszó */}

            <div className="admin-login-field">

              <label htmlFor="admin-password">
                Jelszó
              </label>

              <div className="admin-password-wrapper">

                <input
                  id="admin-password"
                  className="admin-login-input"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  placeholder="Add meg a jelszavad"
                  autoComplete="current-password"
                  required
                  disabled={busy}
                />

                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={
                    showPassword
                      ? "Jelszó elrejtése"
                      : "Jelszó megjelenítése"
                  }
                  disabled={busy}
                >
                  {showPassword ? "Elrejt" : "Mutat"}
                </button>

              </div>

            </div>

            {/* Bejelentkezés gomb */}

            <button
              type="submit"
              className="btn btn-collection admin-login-submit"
              disabled={busy}
            >
              {busy && (
                <span
                  className="spinner-border spinner-border-sm"
                  aria-hidden="true"
                />
              )}

              {busy
                ? "Bejelentkezés..."
                : "Bejelentkezés"}

            </button>

          </form>

        )}

        {/* Vissza a nyilvános oldalra */}

        <div className="admin-login-footer">

          <Link to="/collection">
            ← Vissza a gyűjteményhez
          </Link>

        </div>

      </section>

    </main>
  );
}

export default AdminLoginPage;
