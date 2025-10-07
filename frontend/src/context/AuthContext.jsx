import { createContext, useContext, useState } from "react";
import { loginUser, refreshAccessToken } from "../services/authApi.jsx";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [accessToken, setAccessToken] = useState(
    localStorage.getItem("accessToken")
  );
  const [refreshToken, setRefreshToken] = useState(
    localStorage.getItem("refreshToken")
  );
  const [emailVerified, setEmailVerified] = useState(
    localStorage.getItem("emailVerified")
  );
  const [userId, setUserId] = useState(localStorage.getItem("userId")); // <-- Add this

  const login = async (username, password) => {
    const { accessToken, refreshToken, emailVerified, id } = await loginUser({
      username,
      password,
    });
    setAccessToken(accessToken);
    setRefreshToken(refreshToken);
    setEmailVerified(emailVerified);
    setUserId(id);

    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    localStorage.setItem("userId", id);
    localStorage.setItem("emailVerified", emailVerified);
  };

  const logout = () => {
    setAccessToken(null);
    setRefreshToken(null);
    setUserId(null);
    setEmailVerified(null);
    localStorage.clear();
    window.location.href = "/";
  };
  const refresh = async () => {
    try {
      const { accessToken: newAccess } = await refreshAccessToken(refreshToken);
      setAccessToken(newAccess);
      localStorage.setItem("accessToken", newAccess);
      return newAccess;
    } catch {
      logout();
      throw new Error("Session expired");
    }
  };

  return (
    <AuthContext.Provider
      value={{ accessToken, refreshToken, userId, emailVerified, login, logout, refresh }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
