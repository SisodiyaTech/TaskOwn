import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useTheme } from "../../hooks/useTheme";
import {
  CheckSquare,
  LayoutDashboard,
  CalendarDays,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  User,
} from "lucide-react";

export const Sidebar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const toggleMobileSidebar = () => setIsOpen(!isOpen);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const navLinks = [
    {
      to: "/dashboard",
      label: "Today's Tasks",
      icon: <LayoutDashboard size={20} />,
    },
    {
      to: "/tasks",
      label: "Manage Tasks",
      icon: <CalendarDays size={20} />,
    },
  ];

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between p-4 glass border-r border-white/5 text-gray-900 dark:text-gray-100">
      {/* Branding */}
      <div className="flex flex-col space-y-6">
        <div className="flex items-center space-x-3 px-2 py-2">
          <div className="h-9 w-9 rounded-lg bg-purple-600 flex items-center justify-center shadow-md shadow-purple-600/20">
            <CheckSquare className="text-white" size={20} />
          </div>
          <span className="text-xl font-bold tracking-tight text-gray-950 dark:text-white">
            Task<span className="text-purple-500">Own</span>
          </span>
        </div>

        {/* Links */}
        <nav className="space-y-1">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3 py-2.5 rounded-xl font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-purple-600 text-white shadow-md shadow-purple-500/10"
                    : "text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white"
                }`
              }
            >
              {link.icon}
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Footer Info & Configs */}
      <div className="space-y-4 border-t border-gray-100 dark:border-gray-800 pt-4">
        {/* Toggle Theme button */}
        <button
          onClick={toggleTheme}
          className="flex items-center justify-between w-full px-3 py-2.5 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-white transition-all font-medium"
        >
          <div className="flex items-center space-x-3">
            {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
            <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
          </div>
          <div className="h-2 w-2 rounded-full bg-purple-500" />
        </button>

        {/* User Card */}
        <div className="flex items-center space-x-3 px-3 py-2.5 rounded-xl bg-gray-100/50 dark:bg-gray-800/30 border border-gray-100 dark:border-white/5">
          <div className="h-9 w-9 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-500">
            <User size={18} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate text-gray-900 dark:text-white">
              {user?.username}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {user?.email}
            </p>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="flex items-center space-x-3 w-full px-3 py-2.5 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors font-medium text-left"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-[#0d0e12] border-b border-gray-800 text-white fixed top-0 left-0 right-0 z-40">
        <div className="flex items-center space-x-2">
          <CheckSquare className="text-purple-500" size={24} />
          <span className="font-bold">TaskOwn</span>
        </div>
        <button
          onClick={toggleMobileSidebar}
          className="p-1 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Sidebar overlay Drawer */}
      <div
        className={`fixed inset-y-0 left-0 z-40 w-64 transform ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } md:hidden transition-transform duration-300 ease-in-out pt-16`}
      >
        {sidebarContent}
      </div>
      {isOpen && (
        <div
          onClick={toggleMobileSidebar}
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 fixed inset-y-0 left-0 z-20">
        {sidebarContent}
      </aside>
    </>
  );
};
export default Sidebar;
