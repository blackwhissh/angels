import { createContext, useContext, useState } from "react";
import { loginUser, refreshAccessToken } from "../services/authApi";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [accessToken, setAccessToken] = useState(
    localStorage.getItem("accessToken")
  );
  const [refreshToken, setRefreshToken] = useState(
    localStorage.getItem("refreshToken")
  );
  const [userId, setUserId] = useState(localStorage.getItem("userId")); // <-- Add this

  const login = async (username, password) => {
    const { accessToken, refreshToken, id } = await loginUser({
      username,
      password,
    });
    setAccessToken(accessToken);
    setRefreshToken(refreshToken);
    setUserId(id);

    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    localStorage.setItem("userId", id);
  };

  const logout = () => {
    setAccessToken(null);
    setRefreshToken(null);
    setUserId(null);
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
      value={{ accessToken, refreshToken, userId, login, logout, refresh }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
