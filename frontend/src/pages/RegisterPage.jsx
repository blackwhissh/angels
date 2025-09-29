import React, { useState } from "react";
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

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.repeatPassword) {
      setError(t("passwordsDoNotMatch"));
      return;
    }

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
    }
  };
    return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white px-4">
      
      <form onSubmit={handleSubmit} className="w-full max-w-md py-5">
        <h2 className="text-[#181511] text-[28px] font-bold leading-tight text-center pb-3 pt-5">
          {t("createAccount")}
        </h2>

        {/* First Name */}
        <div className="w-full py-2">
          <label className="flex flex-col w-full">
            <p className="text-[#181511] text-base font-medium pb-2">{t("firstName")}</p>
            <input
              type="text"
              name="firstName"
              value={form.firstName}
              onChange={handleChange}
              placeholder={t("enterFirstName")}
              required
              className="form-input w-full rounded-xl border border-[#e6e1db] bg-white text-[#181511] placeholder:text-[#897661] p-[15px] text-base focus:outline-0 focus:ring-0 focus:border-[#e6e1db] h-14"
            />
          </label>
        </div>

        {/* Last Name */}
        <div className="w-full py-2">
          <label className="flex flex-col w-full">
            <p className="text-[#181511] text-base font-medium pb-2">{t("lastName")}</p>
            <input
              type="text"
              name="lastName"
              value={form.lastName}
              onChange={handleChange}
              placeholder={t("enterLastName")}
              required
              className="form-input w-full rounded-xl border border-[#e6e1db] bg-white text-[#181511] placeholder:text-[#897661] p-[15px] text-base focus:outline-0 focus:ring-0 focus:border-[#e6e1db] h-14"
            />
          </label>
        </div>

        {/* Username */}
        <div className="w-full py-2">
          <label className="flex flex-col w-full">
            <p className="text-[#181511] text-base font-medium pb-2">{t("username")}</p>
            <input
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder={t("enterUsername")}
              required
              className="form-input w-full rounded-xl border border-[#e6e1db] bg-white text-[#181511] placeholder:text-[#897661] p-[15px] text-base focus:outline-0 focus:ring-0 focus:border-[#e6e1db] h-14"
            />
          </label>
        </div>

        {/* Password */}
        <div className="w-full py-2">
          <label className="flex flex-col w-full">
            <p className="text-[#181511] text-base font-medium pb-2">{t("password")}</p>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder={t("enterPassword")}
              required
              className="form-input w-full rounded-xl border border-[#e6e1db] bg-white text-[#181511] placeholder:text-[#897661] p-[15px] text-base focus:outline-0 focus:ring-0 focus:border-[#e6e1db] h-14"
            />
          </label>
        </div>

        {/* Repeat Password */}
        <div className="w-full py-2">
          <label className="flex flex-col w-full">
            <p className="text-[#181511] text-base font-medium pb-2">{t("repeatPassword")}</p>
            <input
              type="password"
              name="repeatPassword"
              value={form.repeatPassword}
              onChange={handleChange}
              placeholder={t("repeatPassword")}
              required
              className="form-input w-full rounded-xl border border-[#e6e1db] bg-white text-[#181511] placeholder:text-[#897661] p-[15px] text-base focus:outline-0 focus:ring-0 focus:border-[#e6e1db] h-14"
            />
          </label>
        </div>

        {/* Phone Number */}
        <div className="w-full py-2">
          <label className="flex flex-col w-full">
            <p className="text-[#181511] text-base font-medium pb-2">{t("phone")}</p>
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder={t("enterPhone")}
              required
              className="form-input w-full rounded-xl border border-[#e6e1db] bg-white text-[#181511] placeholder:text-[#897661] p-[15px] text-base focus:outline-0 focus:ring-0 focus:border-[#e6e1db] h-14"
            />
          </label>
        </div>

        {/* Email */}
        <div className="w-full py-2">
          <label className="flex flex-col w-full">
            <p className="text-[#181511] text-base font-medium pb-2">{t("email")}</p>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder={t("enterEmail")}
              required
              className="form-input w-full rounded-xl border border-[#e6e1db] bg-white text-[#181511] placeholder:text-[#897661] p-[15px] text-base focus:outline-0 focus:ring-0 focus:border-[#e6e1db] h-14"
            />
          </label>
        </div>

        {/* Register Button */}
        <div className="w-full py-4">
          <button
            type="submit"
            className="w-full h-10 rounded-full bg-[#ec8d27] text-[#181511] text-sm font-bold tracking-[0.015em]"
          >
            {t("register")}
          </button>
        </div>

        {/* Links */}
        <p className="text-[#897661] text-sm text-center underline pt-1 pb-3">
          <Link to={"/login"} className="underline text-[#897661]">{t("haveAnAccount")}</Link>
        </p>
      </form>
    </div>
  );
}

export default RegisterPage;
