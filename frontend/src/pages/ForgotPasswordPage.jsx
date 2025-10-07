import React, { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../services/authApi";
import { useTranslation } from "react-i18next";

// Log environment variables on component load
console.log('ForgotPasswordPage - VITE_API_URL:', import.meta.env.VITE_API_URL);
console.log('ForgotPasswordPage - All env vars:', import.meta.env);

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
      // Check if it's a rate limiting error
      if (err.message && err.message.includes("Please wait")) {
        // Extract minutes from the error message
        const match = err.message.match(/Please wait (\d+) minutes/);
        if (match) {
          const minutes = match[1];
          setError(t("waitBeforeNextPasswordReset", { minutes }));
        } else {
          setError(t("rateLimitExceeded"));
        }
      } else {
        setError(err.message || "Failed to send reset email");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-grow items-center justify-center mt-20 px-4 md:px-40 py-5">
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg max-w-[512px] w-full p-8 flex flex-col">
        <form onSubmit={handleSubmit} className="w-full">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full mb-6 bg-[#f0f3f5]">
              <svg
                className="h-8 w-8 text-[#ed8b2a]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                />
              </svg>
            </div>
            <h2 className="text-[#181511] text-[28px] font-bold leading-tight text-center pb-3">
              {t("forgotPassword")}
            </h2>

            <p className="text-[#897661] text-sm text-center pb-6">
              {t("forgotPasswordDescription")}
            </p>

            {message && (
              <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-800 rounded-xl">
                <p className="text-sm font-medium">{message}</p>
              </div>
            )}

            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl">
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}

        <div className="py-3">
          <label className="block text-[#181511] text-base font-medium pb-2">
            {t("emailAddress")}
          </label>
            <input
              type="email"
              placeholder={t("enterEmail")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-xl border border-[#e6e1db] bg-white h-14 px-[15px] text-base text-[#181511] placeholder:text-[#897661] focus:outline-none focus:border-[#e6e1db]"
            />
        </div>

            <div className="py-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full h-10 rounded-full bg-[#ec8d27] text-[#181511] font-bold text-sm tracking-wide transition-colors hover:bg-[#d67a1f] focus:outline-none focus:ring-2 focus:ring-[#ec8d27] focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                    {t("processing")}
                  </span>
                ) : (
                  t("sendResetEmail")
                )}
              </button>
            </div>

            <div className="text-center pt-4">
              <Link
                to="/login"
                className="text-[#ed8b2a] hover:text-[#d17a1f] text-sm font-medium transition-colors duration-200"
              >
                {t("backToLogin")}
              </Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;

