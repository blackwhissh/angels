import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { resetPassword, validateResetToken } from "../services/authApi";
import { useTranslation } from "react-i18next";

function ResetPasswordPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  const [form, setForm] = useState({
    newPassword: "",
    confirmPassword: ""
  });
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [tokenValid, setTokenValid] = useState(false);

  useEffect(() => {
    const validateToken = async () => {
      if (!token) {
        setError("Invalid reset link");
        setValidating(false);
        return;
      }

      try {
        await validateResetToken(token);
        setTokenValid(true);
      } catch (err) {
        setError("Invalid or expired reset link");
      } finally {
        setValidating(false);
      }
    };

    validateToken();
  }, [token]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    if (form.newPassword !== form.confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    if (form.newPassword.length < 6) {
      setError("Password must be at least 6 characters long");
      setLoading(false);
      return;
    }

    try {
      await resetPassword(token, form.newPassword, form.confirmPassword);
      setMessage("Password reset successfully! You can now log in with your new password.");
      setTimeout(() => {
        navigate("/login");
      }, 3000);
    } catch (err) {
      setError(err.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  if (validating) {
    return (
      <div className="flex flex-col flex-grow px-4 sm:px-6 md:px-40 py-4 sm:py-6 md:py-5">
        <div className="layout-container flex h-full grow flex-col">
          <div className="flex flex-1 justify-center items-center">
            <div className="w-full max-w-[512px] bg-white rounded-2xl shadow-lg p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#ed8b2a] mx-auto mb-4"></div>
            <p className="text-[#897661]">Validating reset link...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!tokenValid) {
    return (
      <div className="flex flex-col flex-grow px-4 sm:px-6 md:px-40 py-4 sm:py-6 md:py-5">
        <div className="layout-container flex h-full grow flex-col">
          <div className="flex flex-1 justify-center items-center">
            <div className="w-full max-w-[512px] bg-white rounded-2xl shadow-lg p-8 text-center">
            <h2 className="text-[#181511] text-[28px] font-bold leading-tight pb-3">
              {t("invalidResetLink")}
            </h2>
            <p className="text-[#897661] pb-6">
              {t("resetLinkExpired")}
            </p>
            <Link
              to="/forgot-password"
              className="inline-block bg-[#ed8b2a] text-white font-medium py-3 px-6 rounded-xl hover:bg-[#d17a1f] focus:outline-none focus:ring-2 focus:ring-[#ed8b2a] focus:ring-opacity-50 transition-colors duration-200"
            >
              {t("requestNewReset")}
            </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-grow px-4 sm:px-6 md:px-40 py-4 sm:py-6 md:py-5">
      <div className="layout-container flex h-full grow flex-col">
        <div className="flex flex-1 justify-center items-center">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-[512px] bg-white rounded-2xl shadow-lg p-8"
          >
        <h2 className="text-[#181511] text-[28px] font-bold leading-tight text-center pb-3 pt-5">
          {t("resetPassword")}
        </h2>

        <p className="text-[#897661] text-sm text-center pb-6">
          {t("resetPasswordDescription")}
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
            {t("newPassword")}
          </label>
          <input
            type="password"
            name="newPassword"
            placeholder="Enter new password"
            value={form.newPassword}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-[#e6e1db] bg-white h-14 px-[15px] text-base text-[#181511] placeholder:text-[#897661] focus:outline-none focus:border-[#e6e1db]"
          />
        </div>

        <div className="py-3">
          <label className="block text-[#181511] text-base font-medium pb-2">
            {t("confirmPassword")}
          </label>
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm new password"
            value={form.confirmPassword}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-[#e6e1db] bg-white h-14 px-[15px] text-base text-[#181511] placeholder:text-[#897661] focus:outline-none focus:border-[#e6e1db]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#ed8b2a] text-white font-medium py-4 px-6 rounded-xl hover:bg-[#d17a1f] focus:outline-none focus:ring-2 focus:ring-[#ed8b2a] focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
        >
          {loading ? t("resetting") : t("resetPassword")}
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
      </div>
    </div>
  );
}

export default ResetPasswordPage;

