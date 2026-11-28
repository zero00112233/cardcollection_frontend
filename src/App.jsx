
import React from "react";
import { Routes, Route } from "react-router-dom";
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

import "./App.css";

function App() {

  
 const { hasCardsForSale } = useContext(ApiContext);

  return (
    <div className="site-layout">

      {/* Egységes navigáció */}

      <SiteNavbar
        hasCardsForSale={hasCardsForSale}
      />

      {/* Aktuális oldal */}

      <div className="site-content">

        <Routes>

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

        </Routes>

      </div>

      {/* Egységes lábléc */}

      <SiteFooter
        hasCardsForSale={hasCardsForSale}
      />

    </div>
  );
}

export default App;
