import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import NavbarLoginCheck from "./NavbarLoginCheck.jsx";
import Navbar from "./Navbar.jsx";
import { useTranslation } from "react-i18next";

const Header = () => {
  const { t } = useTranslation();
  const { accessToken, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  const handleLogout = () => {
    logout();
    localStorage.removeItem("userId");
  };

  return (
    <header id="navigation" className="bg-[#111] text-white px-4 sm:px-6 md:px-10 py-3">
      <div className="flex items-center justify-between">
        {/* Left side: Logo and Title */}
        <Link 
          to="/" 
          className="flex items-center gap-4 hover:opacity-80 transition-opacity duration-200 cursor-pointer"
        >
          <div className="size-10">
            <img
              src="/logo512.png"
              alt="Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <h2 className="text-[#ed8b2a] text-lg font-bold">{t("welcome")}</h2>
        </Link>

        {/* Right side: Desktop nav and hamburger toggle */}
        <div className="flex items-center gap-6">
          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <LanguageSwitcher />
            <Navbar />
            <NavbarLoginCheck
              accessToken={accessToken}
              handleLogout={handleLogout}
            />
          </div>

          {/* Hamburger for mobile */}
          <button
            onClick={toggleMenu}
            className="md:hidden text-white focus:outline-none focus:ring-2 focus:ring-[#ed8b2a] focus:ring-opacity-50 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label={menuOpen ? t("closeMenu") : t("openMenu")}
          >
            <svg
              className="w-6 h-6 transition-transform duration-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={
                  menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"
                }
                className="transition-all duration-300"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
          menuOpen ? "max-h-[545px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="flex flex-col mt-4 gap-2 bg-[#111]/80 py-4 px-2 rounded-lg slide-in">
          <LanguageSwitcher />
          <Navbar onNavigate={closeMenu} />
          <NavbarLoginCheck
            accessToken={accessToken}
            handleLogout={handleLogout}
            onNavigate={closeMenu}
          />
        </div>
      </div>
    </header>
  );
};

function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  return (
    <div className="flex gap-2">
      <button
        onClick={() => changeLanguage("en")}
        className="text-sm font-medium hover:text-[#d67a1f] focus:outline-none focus:ring-2 focus:ring-[#d67a1f] focus:ring-opacity-50 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center button-press"
      >
        EN
      </button>
      <button
        onClick={() => changeLanguage("ka")}
        className="text-sm font-medium hover:text-[#d67a1f] focus:outline-none focus:ring-2 focus:ring-[#d67a1f] focus:ring-opacity-50 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center button-press"
      >
        ქა
      </button>
    </div>
  );
}

export default Header;
