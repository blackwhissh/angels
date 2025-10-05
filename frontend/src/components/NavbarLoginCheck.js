import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const NavbarLoginCheck = ({ accessToken, handleLogout, onNavigate }) => {
  const { t } = useTranslation();

  return (
    <div className="flex gap-2">
      {!accessToken ? (
        <Link to="/login" onClick={onNavigate}>
          <button className="flex min-w-[84px] cursor-pointer items-center justify-center rounded-xl h-10 px-4 bg-[#f4f2f0] text-[#181411] text-sm font-bold button-press focus-ring">
            {t("signIn")}
          </button>
        </Link>
      ) : (
        <>
          <Link to="/profile" onClick={onNavigate}>
            <button className="flex min-w-[84px] cursor-pointer items-center justify-center rounded-xl h-10 px-4 bg-[#f4f2f0] text-[#181411] text-sm font-bold button-press focus-ring">
              {t("profile")}
            </button>
          </Link>
          <button
            onClick={() => {
              handleLogout();
              if (onNavigate) onNavigate();
            }}
            className="flex min-w-[84px] cursor-pointer items-center justify-center rounded-xl h-10 px-4 bg-red-200 text-[#181411] text-sm font-bold button-press focus-ring"
          >
            {t("logOut")}
          </button>
        </>
      )}
    </div>
  );
};

export default NavbarLoginCheck;
