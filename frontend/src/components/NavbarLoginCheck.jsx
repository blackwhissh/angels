import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";

const NavbarLoginCheck = ({ accessToken, handleLogout, onNavigate }) => {
  const { t } = useTranslation();
  const { user, verifyAdminStatus } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const checkAdminStatus = async () => {
      if (accessToken && user?.role === 'ROLE_ADMIN') {
        try {
          const adminStatus = await verifyAdminStatus();
          setIsAdmin(adminStatus);
        } catch (error) {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
    };

    checkAdminStatus();
  }, [accessToken, user, verifyAdminStatus]);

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
          {isAdmin && (
            <Link to="/admin" onClick={onNavigate}>
              <button className="flex min-w-[84px] cursor-pointer items-center justify-center rounded-xl h-10 px-4 bg-purple-200 text-purple-800 text-sm font-bold button-press focus-ring">
                👑 Admin
              </button>
            </Link>
          )}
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
