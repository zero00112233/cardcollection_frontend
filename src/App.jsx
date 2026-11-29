
import { useContext } from "react";
import { Routes, Route, Outlet, Navigate } from "react-router-dom";
import { ApiContext } from "./api/Context/apiContext";

import SiteNavbar from "./api/components/SiteNavbar";
import SiteFooter from "./api/components/SiteFooter";

import HomePage from "./pages/HomePage";
import CollectionPage from "./pages/CollectionPage";
import CardDetailPage from "./pages/CardDetailPage";
import ForSalePage from "./pages/ForSalePage";
import ContactPage from "./pages/ContactPage";
import NotFoundPage from "./pages/NotFoundPage";

import AdminLoginPage from "./pages/admin/AdminLoginPage";
import { AdminSessionProvider } from "./api/Context/AdminSessionContext";
import RequireAdmin from "./pages/admin/RequireAdmin";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminCardsPage from "./pages/admin/AdminCardsPage";
import AdminCreateCardPage from "./pages/admin/AdminCreateCardPage";
import AdminEditCardPage from "./pages/admin/AdminEditCardPage";
import AdminFeaturedCardsPage from "./pages/admin/AdminFeaturedCardsPage";
import AdminForSalePage from "./pages/admin/AdminForSalePage";

import "./App.css";

/* =========================================
   Nyilvános weboldal elrendezése
   ========================================= */

function PublicLayout({ hasCardsForSale }) {
  return (
    <div className="site-layout">

      <SiteNavbar
        hasCardsForSale={hasCardsForSale}
      />

      <div className="site-content">
        <Outlet />
      </div>

      <SiteFooter
        hasCardsForSale={hasCardsForSale}
      />

    </div>
  );
}

/* =========================================
   Alkalmazás útvonalai
   ========================================= */

function App() {
  const { hasCardsForSale } = useContext(ApiContext);

  return (
    <Routes>

      {/* Nyilvános weboldal */}

      <Route
        element={
          <PublicLayout
            hasCardsForSale={hasCardsForSale}
          />
        }
      >

        <Route
          path="/"
          element={<HomePage />}
        />

        <Route
          path="/collection"
          element={<CollectionPage />}
        />

        <Route
          path="/collection/:cardId"
          element={<CardDetailPage />}
        />

        <Route
          path="/for-sale"
          element={<ForSalePage />}
        />

        <Route
          path="/contact"
          element={<ContactPage />}
        />

        <Route
          path="*"
          element={<NotFoundPage />}
        />

      </Route>

      {/* Adminisztráció */}

      <Route
        path="/admin"
        element={<AdminSessionProvider />}
      >

        {/* Bejelentkezési oldal */}

        <Route
          path="login"
          element={
            <div className="admin-login-standalone">
              <AdminLoginPage />
            </div>
          }
        />

        {/* Jogosultságvédelem */}

        <Route element={<RequireAdmin />}>

          {/* Adminisztrációs elrendezés */}

          <Route element={<AdminLayout />}>

            {/* Alapértelmezett adminoldal */}

            <Route
              index
              element={
                <Navigate to="/admin/cards" replace />
              }
            />

            {/* Paklik kezelése */}

            <Route
              path="cards"
              element={<AdminCardsPage />}
            />

            {/* Új pakli felvétele */}

            <Route
              path="cards/new"
              element={<AdminCreateCardPage />}
            />
            <Route
  path="cards/:cardId/edit"
  element={<AdminEditCardPage />}
/>
<Route
  path="featured"
  element={<AdminFeaturedCardsPage />}
/>
<Route
  path="for-sale"
  element={<AdminForSalePage />}
/>

            {/* Ismeretlen adminisztrációs útvonal */}

            <Route
              path="*"
              element={
                <Navigate to="/admin/cards" replace />
              }
            />

          </Route>

        </Route>

      </Route>

    </Routes>
  );
}

export default App;
