import React, { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import DashboardLayout from "../layouts/DashboardLayout";
import { CheckSquare } from "lucide-react";

// Lazy-loaded Page views
const Login = lazy(() => import("../pages/auth/Login"));
const Register = lazy(() => import("../pages/auth/Register"));
const Dashboard = lazy(() => import("../pages/dashboard/Dashboard"));
const ManageTasks = lazy(() => import("../pages/tasks/ManageTasks"));
const NotFound = lazy(() => import("../pages/errors/NotFound"));

// Sleek Page Fallback Loader during Route Changes
const PageLoader = () => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center">
    <div className="flex flex-col items-center space-y-4">
      <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center border border-purple-500/25">
        <CheckSquare className="text-purple-500 animate-spin" size={24} />
      </div>
      <span className="text-gray-500 dark:text-gray-400 text-sm font-medium">
        Loading view...
      </span>
    </div>
  </div>
);

export const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public Auth Routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          {/* Protected Dashboard Routes */}
          <Route element={<DashboardLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/tasks" element={<ManageTasks />} />
            {/* Catch-all dashboard route redirects to dashboard */}
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};
export default AppRoutes;
