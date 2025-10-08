import React, { useEffect, useState } from "react";
import axios from "axios";
import apiClient from "../services/apiClient";
import { useTranslation } from "react-i18next";


export default function ProfilePage() {
  const { t } = useTranslation();
  const [showPasswordFields, setShowPasswordFields] = useState(false);
  const togglePasswordFields = () => setShowPasswordFields(!showPasswordFields);
  const [form, setForm] = useState({
    username: "",
    email: "",
    phone: "",
    firstName: "",
    lastName: "",
    password: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  useEffect(() => {
  const fetchUser = async () => {
    try {
      const res = await apiClient.get("/auth/user");
      const { username, email, phone, firstName, lastName } = res.data;
      setForm((prev) => ({
        ...prev,
        username,
        email,
        phone: phone || "",
        firstName: firstName || "",
        lastName: lastName || "",
      }));
    } catch (err) {
      console.error("Failed to fetch user info:", err);
    }
  };

  fetchUser();
}, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  const payload = {
    firstName: form.firstName?.trim() || null,
    lastName: form.lastName?.trim() || null,
    phone: form.phone?.trim() || null,
    password: form.password || null,
    newPassword: form.newPassword || null,
    repeatPassword: form.confirmNewPassword || null,
  };

  try {
    await apiClient.post("/auth/edit", payload);
    alert(t("profileUpdated"));
  } catch (err) {
    alert(t("profileError"));
    console.error(err);
  }
};

  return (
  <div className="flex flex-col flex-grow px-4 md:px-40 py-5">
    <div className="layout-container flex h-full grow flex-col">
      <div className="flex justify-center items-center flex-1 px-4 py-10">
        <div className="bg-white rounded-2xl shadow-lg w-full max-w-[640px] p-6">
          <form onSubmit={handleSubmit} className="flex flex-col">
            <h2 className="text-[#181511] text-[28px] font-bold text-center pb-6">
              {t("myProfile")}
            </h2>

            {[
              { label: t("username"), name: "username", disabled: true },
              { label: t("email"), name: "email", disabled: true },
              { label: t("phone"), name: "phone" },
              { label: t("firstName"), name: "firstName" },
              { label: t("lastName"), name: "lastName" },
            ].map((field) => (
              <div className="flex items-start gap-4 py-3" key={field.name}>
                <label className="flex flex-col w-full">
                  <p className="text-[#181511] text-base font-medium pb-2">
                    {field.label}
                  </p>
                  <input
                    type="text"
                    name={field.name}
                    value={form[field.name]}
                    onChange={handleChange}
                    disabled={field.disabled}
                    className={`form-input w-full rounded-xl border border-[#e6e1db] bg-white p-[15px] text-[#181511] placeholder:text-[#897661] text-base font-normal leading-normal focus:outline-0 focus:ring-0 ${
                      field.disabled ? "bg-gray-100 cursor-not-allowed" : ""
                    }`}
                  />
                </label>
              </div>
            ))}

            <div className="pt-4">
              <button
                type="button"
                onClick={togglePasswordFields}
                className="text-sm font-bold text-[#ec8d27] underline hover:text-[#b46c16] transition"
              >
                {showPasswordFields
                  ? t("cancelPasswordChange")
                  : t("changePassword")}
              </button>
            </div>

            <div
              className={`transition-all duration-500 overflow-hidden ${
                showPasswordFields ? "max-h-[500px] pt-4" : "max-h-0"
              }`}
            >
              <div className="flex flex-col gap-4">
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  className="form-input w-full rounded-xl border border-[#e6e1db] bg-white p-[15px] text-[#181511] placeholder:text-[#897661] text-base font-normal leading-normal focus:outline-0 focus:ring-0"
                  placeholder="Current password"
                />
                <input
                  type="password"
                  name="newPassword"
                  value={form.newPassword}
                  onChange={handleChange}
                  className="form-input w-full rounded-xl border border-[#e6e1db] bg-white p-[15px] text-[#181511] placeholder:text-[#897661] text-base font-normal leading-normal focus:outline-0 focus:ring-0"
                  placeholder="New password"
                />
                <input
                  type="password"
                  name="confirmNewPassword"
                  value={form.confirmNewPassword}
                  onChange={handleChange}
                  className="form-input w-full rounded-xl border border-[#e6e1db] bg-white p-[15px] text-[#181511] placeholder:text-[#897661] text-base font-normal leading-normal focus:outline-0 focus:ring-0"
                  placeholder="Confirm new password"
                />
              </div>
            </div>

            <div className="pt-6">
              <button
                type="submit"
                className="flex w-full cursor-pointer items-center justify-center rounded-full h-12 px-4 bg-[#ec8d27] hover:bg-[#d67a1f] text-white text-sm font-bold transition-colors"
              >
                {t("saveChanges")}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
);

}
