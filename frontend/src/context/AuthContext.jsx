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
  const [userId, setUserId] = useState(localStorage.getItem("userId"));
  const [username, setUsername] = useState(localStorage.getItem("username"));
  const [userRole, setUserRole] = useState(localStorage.getItem("userRole"));

  const login = async (username, password) => {
    const response = await loginUser({
      username,
      password,
    });
    
    const { accessToken, refreshToken, emailVerified, id, username: responseUsername, role } = response;
    
    setAccessToken(accessToken);
    setRefreshToken(refreshToken);
    setEmailVerified(emailVerified);
    setUserId(id);
    setUsername(responseUsername);
    setUserRole(role);

    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    localStorage.setItem("userId", id);
    localStorage.setItem("emailVerified", emailVerified);
    localStorage.setItem("username", responseUsername);
    localStorage.setItem("userRole", role);
  };

  const logout = () => {
    setAccessToken(null);
    setRefreshToken(null);
    setUserId(null);
    setEmailVerified(null);
    setUsername(null);
    setUserRole(null);
    localStorage.clear();
    window.location.href = "/";
  };
  const refresh = async () => {
    if (!refreshToken) {
      logout();
      throw new Error("No refresh token available");
    }
    
    try {
      const { accessToken: newAccess } = await refreshAccessToken(refreshToken);
      setAccessToken(newAccess);
      localStorage.setItem("accessToken", newAccess);
      return newAccess;
    } catch (error) {
      console.error("Token refresh failed:", error);
      logout();
      throw new Error("Session expired - please login again");
    }
  };

  // Function to get current user info from API
  const getCurrentUser = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/user`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json"
        }
      });
      
      if (response.ok) {
        const userData = await response.json();
        // Update user info in context if needed
        return userData;
      }
      return null;
    } catch (error) {
      console.error('Failed to get current user:', error);
      return null;
    }
  };

  // Cache admin status to reduce API calls
  const [adminStatusCache, setAdminStatusCache] = useState({
    isAdmin: false,
    timestamp: 0,
    ttl: 5 * 60 * 1000 // 5 minutes cache
  });

  // Function to verify admin status with backend
  const verifyAdminStatus = async (forceRefresh = false) => {
    const now = Date.now();
    
    // Return cached result if still valid and not forcing refresh
    if (!forceRefresh && adminStatusCache.timestamp + adminStatusCache.ttl > now) {
      return adminStatusCache.isAdmin;
    }

    try {
      // Use a dedicated admin check endpoint instead of users list
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/admin/check`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest" // CSRF protection
        }
      });
      
      const isAdmin = response.ok;
      
      // Update cache
      setAdminStatusCache({
        isAdmin,
        timestamp: now,
        ttl: adminStatusCache.ttl
      });
      
      return isAdmin;
    } catch (error) {
      console.error('Failed to verify admin status:', error);
      
      // Update cache with failure
      setAdminStatusCache({
        isAdmin: false,
        timestamp: now,
        ttl: adminStatusCache.ttl
      });
      
      return false;
    }
  };

  // Create user object for easier access
  const user = {
    id: userId,
    username: username,
    role: userRole,
    emailVerified: emailVerified
  };

  return (
    <AuthContext.Provider
      value={{ accessToken, refreshToken, userId, emailVerified, username, userRole, user, login, logout, refresh, getCurrentUser, verifyAdminStatus }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
