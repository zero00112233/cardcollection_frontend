
import React from "react";
import { Routes, Route, Outlet, Navigate } from "react-router-dom";
import { useContext } from "react";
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
import AdminHomePage from "./pages/admin/AdminHomePage";
import AdminLayout from "./pages/admin/AdminLayout";

import "./App.css";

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

        {/* Közös adminisztrációs elrendezés */}

        <Route element={<AdminLayout />}>

          <Route
            index
            element={<AdminHomePage />}
          />

          <Route
            path="*"
            element={<Navigate to="/admin" replace />}
          />

        </Route>

      </Route>

    </Route>

  </Routes>
);

}

export default App;
