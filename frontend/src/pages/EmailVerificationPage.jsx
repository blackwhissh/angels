import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { sendVerificationEmail } from "../services/authApi.jsx";

const EmailVerificationPage = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [verificationSuccess, setVerificationSuccess] = useState(false);
  const [tokenError, setTokenError] = useState("");

  // Check if there's a verification token in the URL
  useEffect(() => {
    const token = searchParams.get('token');
    if (token) {
      handleVerifyEmailWithToken(token);
    }
  }, [searchParams]);

  const handleSendVerificationEmail = async () => {
    setLoading(true);
    setError("");
    setMessage("");
    setTokenError("");

    try {
      await sendVerificationEmail();
      setMessage(t("verificationEmailSent"));
    } catch (err) {
      // Check if it's a rate limiting error
      if (err.message && err.message.includes("Please wait")) {
        // Extract hours and minutes from the error message
        const match = err.message.match(/Please wait (\d+) hours and (\d+) minutes/);
        if (match) {
          const hours = match[1];
          const minutes = match[2];
          setError(t("waitBeforeNextVerification", { hours, minutes }));
        } else {
          setError(t("rateLimitExceeded"));
        }
      } else {
        setError(err.message || t("failedToSendVerification"));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmailWithToken = async (token) => {
    setLoading(true);
    setError("");
    setMessage("");
    setTokenError("");

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/verify-email?token=${token}`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json"
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to verify email");
      }

      const result = await response.json();
      setMessage(result.message || t("emailVerifiedSuccessMessage"));
      setVerificationSuccess(true);
      
      // Redirect to cart page after successful verification
      setTimeout(() => window.location.href = "/cart", 3000);
    } catch (err) {
      const errorMessage = err.message || "Failed to verify email";
      
      // Check for specific token errors based on backend messages
      if (errorMessage.includes("Invalid or expired verification token") || 
          errorMessage.includes("Verification token has expired")) {
        setTokenError(t("tokenExpiredMessage"));
      } else if (errorMessage.includes("Verification token has already been used") ||
                 errorMessage.includes("Email is already verified")) {
        setMessage(t("emailVerifiedSuccessMessage"));
        setVerificationSuccess(true);
        // Redirect to cart page since email is already verified
        setTimeout(() => window.location.href = "/cart", 2000);
      } else {
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-grow px-4 sm:px-6 md:px-40 py-4 sm:py-6 md:py-5">
      <div className="layout-container flex h-full grow flex-col">
        <div className="flex flex-1 justify-center items-center">
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg max-w-[512px] w-full p-8 flex flex-col">
          <div className="text-center">
            <div className={`mx-auto flex items-center justify-center h-16 w-16 rounded-full mb-6 ${
              verificationSuccess ? "bg-green-100" : "bg-[#f0f3f5]"
            }`}>
              {verificationSuccess ? (
                <svg
                  className="h-8 w-8 text-green-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              ) : (
                <svg
                  className="h-8 w-8 text-[#34b3f3]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              )}
            </div>
            
            <h1 className="text-[#121517] text-[28px] font-bold leading-tight text-center pb-3">
              {verificationSuccess ? t("emailVerified") : t("emailVerificationRequired")}
            </h1>
            
            <p className="text-[#121517] text-base mb-6 text-center">
              {verificationSuccess 
                ? t("emailVerifiedSuccessMessage")
                : t("emailVerificationMessage")
              }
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

            {tokenError && (
              <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-xl">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  <div>
                    <p className="text-sm font-medium">{tokenError}</p>
                    {tokenError.includes("expired") && (
                      <button
                        onClick={handleSendVerificationEmail}
                        disabled={loading}
                        className="mt-2 text-sm text-yellow-700 underline hover:text-yellow-800 focus:outline-none"
                      >
                        {t("requestNewVerificationEmail")}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {!verificationSuccess && (
              <>
                <div className="py-3">
                  <button
                    onClick={handleSendVerificationEmail}
                    disabled={loading}
                    className="w-full h-10 rounded-full bg-[#ec8d27] text-[#181511] font-bold text-sm tracking-wide transition-colors hover:bg-[#d67a1f] focus:outline-none focus:ring-2 focus:ring-[#ec8d27] focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                        {t("processing")}
                      </span>
                    ) : (
                      t("sendVerificationEmail")
                    )}
                  </button>
                </div>

                <div className="mt-6">
                  <p className="text-[#121517] text-sm text-center">
                    {t("checkEmailAndVerify")}
                  </p>
                </div>
              </>
            )}

            {verificationSuccess && (
              <div className="py-3">
                <div className="flex items-center justify-center gap-2 text-green-600">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="font-medium">Verification Complete!</span>
                </div>
              </div>
            )}
          </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailVerificationPage;