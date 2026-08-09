import React, { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  Calendar,
  ListTodo,
  BarChart3,
  User,
  LogOut,
  Menu,
  X,
  Target,
  ChevronRight,
} from "lucide-react";

const AppLayout = () => {
  const { user, logoutUser } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logoutUser();
      success("Logged out successfully");
      navigate("/login");
    } catch (err) {
      error("Error logging out");
    }
  };

  const navItems = [
    { name: "Today's Tasks", path: "/today", icon: Calendar },
    { name: "Master Tasks", path: "/tasks", icon: ListTodo },
    { name: "Dashboard", path: "/dashboard", icon: BarChart3 },
    { name: "Profile", path: "/profile", icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col md:flex-row font-sans">
      {/* Mobile Header */}
      <header className="md:hidden glass fixed top-0 left-0 right-0 z-40 h-16 flex items-center justify-between px-4 border-b border-slate-800">
        <Link to="/today" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-violet-600 to-pink-500 shadow-md shadow-violet-500/10">
            <Target className="h-4.5 w-4.5 text-white" />
          </div>
          <span className="font-outfit font-bold text-lg text-white">TaskOwn</span>
        </Link>
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 transition-colors"
        >
          <Menu className="h-6 w-6" />
        </button>
      </header>

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Drawer Menu */}
      <div
        className={`md:hidden fixed top-0 bottom-0 right-0 z-50 w-72 bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col transition-transform duration-300 ease-in-out transform ${
          mobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800">
          <span className="font-outfit font-bold text-lg text-white">Navigation</span>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* User Info inside mobile drawer */}
        <div className="p-4 border-b border-slate-800/60 flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-violet-600 to-pink-500 flex items-center justify-center font-outfit font-semibold text-white uppercase shadow-inner">
            {user?.username?.substring(0, 2) || "U"}
          </div>
          <div className="overflow-hidden">
            <h4 className="font-outfit font-medium text-white truncate text-sm">
              {user?.username}
            </h4>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${
                    isActive
                      ? "bg-violet-600/15 text-violet-300 border-l-2 border-violet-500"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                  }`
                }
              >
                <Icon className="h-5 w-5" />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              handleLogout();
            }}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-rose-500/20 text-rose-400 hover:bg-rose-500/10 transition-colors font-medium text-sm"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Desktop Sidebar (Left-aligned) */}
      <aside className="hidden md:flex w-64 glass border-r border-slate-800/80 flex-col h-screen fixed top-0 left-0 z-30">
        {/* Brand Logo Header */}
        <div className="h-20 flex items-center gap-2.5 px-6 border-b border-slate-800/60">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 to-pink-500 shadow-md shadow-violet-500/20">
            <Target className="h-5 w-5 text-white" />
          </div>
          <span className="font-outfit font-bold text-xl tracking-wide text-white">
            TaskOwn
          </span>
        </div>

        {/* User Card */}
        <div className="p-5 border-b border-slate-800/40 flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-gradient-to-tr from-violet-500 to-indigo-500 flex items-center justify-center font-outfit font-semibold text-white uppercase shadow-md shadow-violet-500/5">
            {user?.username?.substring(0, 2) || "US"}
          </div>
          <div className="overflow-hidden">
            <h4 className="font-outfit font-semibold text-sm text-slate-100 truncate">
              {user?.username}
            </h4>
            <p className="text-xs text-slate-400 truncate font-mono">{user?.email}</p>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center justify-between px-4 py-3 rounded-xl font-medium text-sm transition-all group ${
                    isActive
                      ? "bg-violet-600/10 text-violet-300 border-r-2 border-violet-500 shadow-sm"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/30"
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-5 w-5 transition-transform group-hover:scale-105" />
                  <span>{item.name}</span>
                </div>
                <ChevronRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity text-slate-500" />
              </NavLink>
            );
          })}
        </nav>

        {/* Logout Footer Section */}
        <div className="p-4 border-t border-slate-800/40">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-rose-500/10 hover:border-rose-500/20 text-rose-400 hover:bg-rose-500/5 transition-all font-medium text-sm cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col md:pl-64 min-w-0 pt-16 md:pt-0">
        <div className="flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto animate-in fade-in duration-500">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AppLayout;
