import React, { createContext, useState, useEffect } from "react";
import toast from "react-hot-toast";
import apiClient from "../api/apiClient";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Auto-login function to fetch profile using token
  const fetchProfile = async () => {
    const token = localStorage.getItem("taskown_token");
    if (!token) {
      setLoading(false);
      return;
    }
    
    try {
      const response = await apiClient.get("/users/profile");
      setUser(response.data);
    } catch (error) {
      console.error("Auto login failed:", error);
      // Clean up if profile fetch fails (e.g. invalid/expired token)
      localStorage.removeItem("taskown_token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();

    // Listen for global auth expired events from apiClient interceptor
    const handleAuthExpired = () => {
      setUser(null);
      toast.error("Session expired. Please log in again.");
    };

    window.addEventListener("auth_expired", handleAuthExpired);
    return () => {
      window.removeEventListener("auth_expired", handleAuthExpired);
    };
  }, []);

  const login = async (email, password) => {
    try {
      const response = await apiClient.post("/users/login", { email, password });
      const { token, ...userData } = response.data;
      
      localStorage.setItem("taskown_token", token);
      setUser(userData);
      toast.success(`Welcome back, ${userData.username}!`);
      return userData;
    } catch (error) {
      toast.error(error.message || "Invalid credentials.");
      throw error;
    }
  };

  const register = async (username, email, password) => {
    try {
      const response = await apiClient.post("/users/register", {
        username,
        email,
        password,
      });
      const { token, ...userData } = response.data;
      
      localStorage.setItem("taskown_token", token);
      setUser(userData);
      toast.success("Account created successfully!");
      return userData;
    } catch (error) {
      toast.error(error.message || "Registration failed.");
      throw error;
    }
  };

  const logout = async () => {
    try {
      // Best effort backend call (ignores failures if server unreachable/auth expired)
      await apiClient.post("/users/logout").catch(() => {});
    } finally {
      localStorage.removeItem("taskown_token");
      setUser(null);
      toast.success("Logged out successfully.");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        checkSession: fetchProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};


