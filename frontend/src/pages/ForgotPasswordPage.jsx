import React, { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../services/authApi";
import { useTranslation } from "react-i18next";

function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await forgotPassword(email);
      setMessage("Password reset email sent successfully! Please check your inbox.");
    } catch (err) {
      setError(err.message || "Failed to send reset email");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-grow items-center justify-center mt-20 px-4 md:px-40 py-5">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[512px] bg-white rounded-2xl shadow-lg p-8"
      >
        <h2 className="text-[#181511] text-[28px] font-bold leading-tight text-center pb-3 pt-5">
          {t("forgotPassword")}
        </h2>

        <p className="text-[#897661] text-sm text-center pb-6">
          {t("forgotPasswordDescription")}
        </p>

        {message && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
            {message}
          </div>
        )}

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <div className="py-3">
          <label className="block text-[#181511] text-base font-medium pb-2">
            {t("emailAddress")}
          </label>
          <input
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-xl border border-[#e6e1db] bg-white h-14 px-[15px] text-base text-[#181511] placeholder:text-[#897661] focus:outline-none focus:border-[#e6e1db]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#ed8b2a] text-white font-medium py-4 px-6 rounded-xl hover:bg-[#d17a1f] focus:outline-none focus:ring-2 focus:ring-[#ed8b2a] focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
        >
          {loading ? t("sending") : t("sendResetEmail")}
        </button>

        <div className="text-center pt-4">
          <Link
            to="/login"
            className="text-[#ed8b2a] hover:text-[#d17a1f] text-sm font-medium transition-colors duration-200"
          >
            {t("backToLogin")}
          </Link>
        </div>
      </form>
    </div>
  );
}

export default ForgotPasswordPage;

