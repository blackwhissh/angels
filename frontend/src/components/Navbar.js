import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

const Navbar = ({ onNavigate }) => {
  const userId = localStorage.getItem("userId");
  const { t } = useTranslation();
  const location = useLocation();

  const navItems = [
    { to: "/", label: t("home") },
    { to: "/shop", label: t("shop.title") },
    { to: "/artist/get/1", label: t("privateCollection.title") },
    ...(userId
      ? [
          { to: "/cart", label: t("cart.title") },
          { to: "/orders", label: t("orders") },
        ]
      : []),
    { to: "/contact", label: t("contact") },
    { to: "/auctions", label: t("auctions.title") },
    { to: "/artists", label: t("artists") }
  ];

  return (
    <nav className="flex flex-col md:flex-row gap-2 md:gap-3">
      {navItems.map(({ to, label }) => (
        <Link
          key={to}
          to={to}
          onClick={onNavigate}
          className={`flex items-center justify-center h-9 px-4 min-w-[64px] rounded-xl text-sm font-bold transition-colors 
            ${
              location.pathname === to
                ? "bg-[#ed8b2a] text-white"
                : "bg-[#f4f2f0] text-[#181411] hover:bg-[#e5e5e5]"
            }`}
          aria-current={location.pathname === to ? "page" : undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
};

export default Navbar;
