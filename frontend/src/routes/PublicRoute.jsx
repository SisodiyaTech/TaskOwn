import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#0b0f19]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-violet-500 border-t-transparent"></div>
          <p className="font-outfit text-sm text-slate-400">Verifying session...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    // If logged in, redirect away from public auth pages to today's tasks
    return <Navigate to="/today" replace />;
  }

  return children;
};

export default PublicRoute;
