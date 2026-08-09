import React, { createContext, useContext, useState, useEffect } from "react";
import { login, register, logout, getProfile } from "../api/auth.api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("taskown_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("taskown_token") || null);
  const [loading, setLoading] = useState(true);

  // Sync profile on mount if token exists
  useEffect(() => {
    const loadProfile = async () => {
      if (token) {
        try {
          const profileData = await getProfile();
          // Update user info, keeping token
          const updatedUser = { ...profileData, token };
          setUser(profileData);
          localStorage.setItem("taskown_user", JSON.stringify(profileData));
        } catch (error) {
          console.error("Failed to load user profile:", error);
          // Token is likely invalid or expired
          handleLogoutCleanup();
        }
      }
      setLoading(false);
    };

    loadProfile();
  }, [token]);

  const handleLogoutCleanup = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("taskown_token");
    localStorage.removeItem("taskown_user");
  };

  const loginUser = async (email, password) => {
    setLoading(true);
    try {
      const data = await login(email, password);
      // Backend returns: { _id, username, email, isAdmin, token }
      setToken(data.token);
      const { token: userToken, ...userData } = data;
      setUser(userData);
      localStorage.setItem("taskown_token", data.token);
      localStorage.setItem("taskown_user", JSON.stringify(userData));
      return { success: true };
    } catch (error) {
      console.error("Login error:", error);
      const message = error.response?.data?.message || "Invalid email or password";
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const registerUser = async (username, email, password) => {
    setLoading(true);
    try {
      const data = await register(username, email, password);
      setToken(data.token);
      const { token: userToken, ...userData } = data;
      setUser(userData);
      localStorage.setItem("taskown_token", data.token);
      localStorage.setItem("taskown_user", JSON.stringify(userData));
      return { success: true };
    } catch (error) {
      console.error("Registration error:", error);
      const message = error.response?.data?.message || "User registration failed";
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const logoutUser = async () => {
    setLoading(true);
    try {
      await logout();
    } catch (error) {
      console.error("Logout error on backend:", error);
    } finally {
      handleLogoutCleanup();
      setLoading(false);
    }
  };

  const value = {
    user,
    token,
    loading,
    loginUser,
    registerUser,
    logoutUser,
    isAuthenticated: !!token,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
