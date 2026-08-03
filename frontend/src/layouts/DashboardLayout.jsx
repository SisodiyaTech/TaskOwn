import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { TaskProvider } from "../context/TaskContext";
import Sidebar from "../components/common/Sidebar";
import { CheckSquare } from "lucide-react";

export const DashboardLayout = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#0d0e12]">
        <div className="animate-pulse flex flex-col items-center space-y-4">
          <div className="h-12 w-12 rounded-xl bg-purple-500/20 flex items-center justify-center border border-purple-500/30">
            <CheckSquare className="text-purple-400 animate-spin" size={24} />
          </div>
          <span className="text-gray-400 text-sm font-medium">Loading session...</span>
        </div>
      </div>
    );
  }

  // Redirect to login if user is not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <TaskProvider>
      <div className="min-h-screen flex bg-gray-50 dark:bg-[#0d0e12] transition-colors duration-200">
        {/* Sidebar Navigation */}
        <Sidebar />

        {/* Main Content Area */}
        <div className="flex-1 md:pl-64 flex flex-col min-w-0">
          <main className="flex-1 p-4 md:p-8 pt-20 md:pt-8 w-full max-w-7xl mx-auto overflow-y-auto">
            {/* Page content rendered here */}
            <Outlet />
          </main>
        </div>
      </div>
    </TaskProvider>
  );
};
export default DashboardLayout;
