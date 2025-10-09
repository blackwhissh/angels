import React, { useState, useEffect } from "react";
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from "../services/authApi";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "react-i18next";
import { showError } from "../components/Notification";

function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    username: "",
    password: "",
    repeatPassword: "",
    phone: "",
    email: ""
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [touchedFields, setTouchedFields] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    
    // Mark field as touched
    setTouchedFields({ ...touchedFields, [name]: true });
    
    // Validate field in real-time only if it's been touched
    const error = validateField(name, value);
    setFieldErrors({ ...fieldErrors, [name]: error });
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    // Mark field as touched when user leaves it
    setTouchedFields({ ...touchedFields, [name]: true });
  };

  // Validate repeat password when password changes
  useEffect(() => {
    if (form.repeatPassword.length > 0) {
      const error = validateField('repeatPassword', form.repeatPassword);
      setFieldErrors(prev => ({ ...prev, repeatPassword: error }));
    }
  }, [form.password, form.repeatPassword]);

  const validateField = (name, value, isSubmission = false) => {
    // For real-time validation, don't show "required" errors immediately
    // Only show format/pattern errors as user types
    
    switch (name) {
      case 'firstName':
        if (isSubmission && !value.trim()) return t("firstNameRequired");
        if ((touchedFields[name] || isSubmission) && !value.trim()) return t("firstNameRequired");
        if (value.length > 0 && !/^[a-zA-Z\s]+$/.test(value)) return t("firstNameAlphaOnly");
        return "";
      
      case 'lastName':
        if (isSubmission && !value.trim()) return t("lastNameRequired");
        if ((touchedFields[name] || isSubmission) && !value.trim()) return t("lastNameRequired");
        if (value.length > 0 && !/^[a-zA-Z\s]+$/.test(value)) return t("lastNameAlphaOnly");
        return "";
      
      case 'password':
        if (isSubmission && !value) return t("passwordRequired");
        if ((touchedFields[name] || isSubmission) && !value) return t("passwordRequired");
        if (value.length > 0 && value.length < 8) return t("passwordMinLength");
        if (value.length >= 8 && !/^(?=.*[a-zA-Z])(?=.*\d).+$/.test(value)) return t("passwordLetterNumber");
        return "";
      
      case 'phone':
        if (isSubmission && !value.trim()) return t("phoneRequired");
        if ((touchedFields[name] || isSubmission) && !value.trim()) return t("phoneRequired");
        if (value.length > 0 && !/^\+?[0-9]+$/.test(value)) return t("phoneFormat");
        return "";
      
      case 'email':
        if (isSubmission && !value.trim()) return t("emailRequired");
        if ((touchedFields[name] || isSubmission) && !value.trim()) return t("emailRequired");
        if (value.length > 0 && !/^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value)) return t("emailInvalid");
        return "";
      
      case 'username':
        if (isSubmission && !value.trim()) return t("usernameRequired");
        if ((touchedFields[name] || isSubmission) && !value.trim()) return t("usernameRequired");
        if (value.length > 0 && value.length < 3) return t("usernameMinLength");
        return "";
      
      case 'repeatPassword':
        if (isSubmission && !value.trim()) return t("passwordRequired");
        if ((touchedFields[name] || isSubmission) && !value.trim()) return t("passwordRequired");
        if (value.length > 0 && form.password && value !== form.password) return t("passwordsDoNotMatch");
        return "";
      
      default:
        return "";
    }
  };

  const validateForm = () => {
    const errors = {};
    let isValid = true;

    // Validate all fields with submission flag
    Object.keys(form).forEach(key => {
      const error = validateField(key, form[key], true); // true for submission validation
      if (error) {
        errors[key] = error;
        isValid = false;
      }
    });

    setFieldErrors(errors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});

    // Validate form before submission
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      await registerUser({
        username: form.username,
        password: form.password,
        email: form.email,
        phone: form.phone,
        firstName: form.firstName,
        lastName: form.lastName
      });

      await login(form.username, form.password);
      navigate("/");
    } catch (err) {
      setError(err.message || t("registrationFailed"));
      console.log(err.message);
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
              {t("createAccount")}
            </h2>

            {error && (
              <p className="text-red-600 text-sm font-medium text-center">{error}</p>
            )}

            <div className="py-3">
              <label className="block text-[#181511] text-base font-medium pb-2">
                {t("firstName")}
              </label>
              <input
                type="text"
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder={t("enterFirstName")}
                required
                className={`w-full rounded-xl border bg-white h-14 px-[15px] text-base text-[#181511] placeholder:text-[#897661] focus:outline-none ${
                  fieldErrors.firstName ? 'border-red-500 focus:border-red-500' : 'border-[#e6e1db] focus:border-[#e6e1db]'
                }`}
              />
              {fieldErrors.firstName && (
                <p className="text-red-500 text-sm mt-1">{fieldErrors.firstName}</p>
              )}
            </div>

            <div className="py-3">
              <label className="block text-[#181511] text-base font-medium pb-2">
                {t("lastName")}
              </label>
              <input
                type="text"
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder={t("enterLastName")}
                required
                className={`w-full rounded-xl border bg-white h-14 px-[15px] text-base text-[#181511] placeholder:text-[#897661] focus:outline-none ${
                  fieldErrors.lastName ? 'border-red-500 focus:border-red-500' : 'border-[#e6e1db] focus:border-[#e6e1db]'
                }`}
              />
              {fieldErrors.lastName && (
                <p className="text-red-500 text-sm mt-1">{fieldErrors.lastName}</p>
              )}
            </div>

            <div className="py-3">
              <label className="block text-[#181511] text-base font-medium pb-2">
                {t("username")}
              </label>
              <input
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder={t("enterUsername")}
                required
                className={`w-full rounded-xl border bg-white h-14 px-[15px] text-base text-[#181511] placeholder:text-[#897661] focus:outline-none ${
                  fieldErrors.username ? 'border-red-500 focus:border-red-500' : 'border-[#e6e1db] focus:border-[#e6e1db]'
                }`}
              />
              {fieldErrors.username && (
                <p className="text-red-500 text-sm mt-1">{fieldErrors.username}</p>
              )}
            </div>

            <div className="py-3">
              <label className="block text-[#181511] text-base font-medium pb-2">
                {t("password")}
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder={t("enterPassword")}
                required
                className={`w-full rounded-xl border bg-white h-14 px-[15px] text-base text-[#181511] placeholder:text-[#897661] focus:outline-none ${
                  fieldErrors.password ? 'border-red-500 focus:border-red-500' : 'border-[#e6e1db] focus:border-[#e6e1db]'
                }`}
              />
              {fieldErrors.password && (
                <p className="text-red-500 text-sm mt-1">{fieldErrors.password}</p>
              )}
            </div>

            <div className="py-3">
              <label className="block text-[#181511] text-base font-medium pb-2">
                {t("repeatPassword")}
              </label>
              <input
                type="password"
                name="repeatPassword"
                value={form.repeatPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder={t("repeatPassword")}
                required
                className={`w-full rounded-xl border bg-white h-14 px-[15px] text-base text-[#181511] placeholder:text-[#897661] focus:outline-none ${
                  fieldErrors.repeatPassword ? 'border-red-500 focus:border-red-500' : 'border-[#e6e1db] focus:border-[#e6e1db]'
                }`}
              />
              {fieldErrors.repeatPassword && (
                <p className="text-red-500 text-sm mt-1">{fieldErrors.repeatPassword}</p>
              )}
            </div>

            <div className="py-3">
              <label className="block text-[#181511] text-base font-medium pb-2">
                {t("phone")}
              </label>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder={t("enterPhone")}
                required
                className={`w-full rounded-xl border bg-white h-14 px-[15px] text-base text-[#181511] placeholder:text-[#897661] focus:outline-none ${
                  fieldErrors.phone ? 'border-red-500 focus:border-red-500' : 'border-[#e6e1db] focus:border-[#e6e1db]'
                }`}
              />
              {fieldErrors.phone && (
                <p className="text-red-500 text-sm mt-1">{fieldErrors.phone}</p>
              )}
            </div>

            <div className="py-3">
              <label className="block text-[#181511] text-base font-medium pb-2">
                {t("email")}
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder={t("enterEmail")}
                required
                className={`w-full rounded-xl border bg-white h-14 px-[15px] text-base text-[#181511] placeholder:text-[#897661] focus:outline-none ${
                  fieldErrors.email ? 'border-red-500 focus:border-red-500' : 'border-[#e6e1db] focus:border-[#e6e1db]'
                }`}
              />
              {fieldErrors.email && (
                <p className="text-red-500 text-sm mt-1">{fieldErrors.email}</p>
              )}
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
                    {t("registering") || "Registering..."}
                  </div>
                ) : (
                  t("register")
                )}
              </button>
            </div>

            <p className="text-[#897661] text-sm text-center underline cursor-pointer">
              <Link to="/login">{t("haveAnAccount")}</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
