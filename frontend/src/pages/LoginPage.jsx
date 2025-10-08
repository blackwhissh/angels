import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "react-i18next";

function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      await login(form.username, form.password);
      navigate("/"); // or any protected page
    } catch (err) {
      setError(t("invalidUsername"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
  <div className="flex flex-col flex-grow px-4 sm:px-6 md:px-40 py-4 sm:py-6 md:py-5">
    <div className="layout-container flex h-full grow flex-col">
      <div className="flex flex-1 justify-center items-center">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-[512px] bg-white rounded-2xl shadow-lg p-8"
        >
      <h2 className="text-[#181511] text-[28px] font-bold leading-tight text-center pb-3 pt-5">
        {t("welcomeBack")}
      </h2>

      {error && (
        <p className="text-red-600 text-sm font-medium text-center">{error}</p>
      )}

      <div className="py-3">
        <label className="block text-[#181511] text-base font-medium pb-2">
          {t("username")}
        </label>
        <input
          type="text"
          name="username"
          placeholder="Enter your username"
          value={form.username}
          onChange={handleChange}
          required
          className="w-full rounded-xl border border-[#e6e1db] bg-white h-14 px-[15px] text-base text-[#181511] placeholder:text-[#897661] focus:outline-none focus:border-[#e6e1db]"
        />
      </div>

      <div className="py-3">
        <label className="block text-[#181511] text-base font-medium pb-2">
          {t("password")}
        </label>
        <input
          type="password"
          name="password"
          placeholder="Enter your password"
          value={form.password}
          onChange={handleChange}
          required
          className="w-full rounded-xl border border-[#e6e1db] bg-white h-14 px-[15px] text-base text-[#181511] placeholder:text-[#897661] focus:outline-none focus:border-[#e6e1db]"
        />
      </div>

      <div className="py-3">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full h-10 rounded-full bg-[#ec8d27] hover:bg-[#d67a1f] text-white font-bold text-sm tracking-wide disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
        >
          {isLoading ? (
            <div className="flex items-center">
              <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-[#181511]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {t("loggingIn") || "Logging in..."}
            </div>
          ) : (
            t("login")
          )}
        </button>
      </div>

      <p className="text-[#897661] text-sm text-center underline cursor-pointer">
        <Link to="/forgot-password">{t("forgotPassword")}</Link>
      </p>
      <p className="text-[#897661] text-sm text-center underline cursor-pointer mt-1">
        <Link to="/register">{t("dontHaveAccount")}</Link>
      </p>
        </form>
      </div>
    </div>
  </div>
);


}

export default LoginPage;
