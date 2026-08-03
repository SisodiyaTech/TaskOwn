import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { CheckSquare } from "lucide-react";

export const AuthLayout = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-height-screen flex flex-col items-center justify-center bg-[#0d0e12]">
        <div className="animate-pulse flex flex-col items-center space-y-4">
          <div className="h-12 w-12 rounded-xl bg-purple-500/20 flex items-center justify-center border border-purple-500/30">
            <CheckSquare className="text-purple-400 animate-spin" size={24} />
          </div>
          <span className="text-gray-400 text-sm font-medium">Validating session...</span>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 overflow-hidden bg-gray-50 dark:bg-[#0d0e12]">
      {/* Decorative gradient glowing spheres */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-purple-500/10 dark:bg-purple-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-blue-500/10 dark:bg-blue-600/10 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md z-10">
        {/* Branding header */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="h-12 w-12 rounded-xl bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-600/30 mb-3">
            <CheckSquare className="text-white" size={26} />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white m-0">
            Task<span className="text-purple-500">Own</span>
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1.5">
            Take ownership of your daily and special tasks.
          </p>
        </div>

        {/* Content Box */}
        <div className="glass rounded-2xl p-8 shadow-xl relative border border-white/5">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
export default AuthLayout;
