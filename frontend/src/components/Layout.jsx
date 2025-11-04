// src/components/Layout.jsx
import React from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header.jsx";
import { useTranslation } from "react-i18next";

const Layout = () => {
  const { t } = useTranslation();
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Background Image (blurred) */}
      <div
    className="fixed inset-0 bg-cover bg-center filter blur-sm scale-105"
    style={{ backgroundImage: "url('/main.jpg')" }}
  ></div>

      {/* Dark gradient overlay */}
  <div className="fixed inset-0 bg-gradient-to-b from-black/70 via-black/40 to-transparent"></div>

      {/* Content */}
  <div className="relative z-10 flex flex-col min-h-screen">
        <Header />
         {/* Info notice about local purchase */}
        <div className="bg-warning-50 text-warning-900 px-4 py-2 text-center shadow-soft border-b border-warning-200">
          <p className="text-sm font-medium">{t("alert")}</p>
        </div>
        <main id="main-content" className="flex-grow">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
