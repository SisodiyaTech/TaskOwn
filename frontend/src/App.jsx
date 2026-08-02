import React, { useState, useEffect } from "react";
import Auth from "./components/Auth";
import Dashboard from "./components/Dashboard";
import MasterTasks from "./components/MasterTasks";
import { LogOut, CalendarRange, User as UserIcon, CheckSquare, BellRing } from "lucide-react";

export default function App() {
  const [user, setUser] = useState(null);
  const [activeView, setActiveView] = useState("dashboard"); // dashboard, master
  const [toasts, setToasts] = useState([]);

  // Load auth state from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (err) {
        localStorage.removeItem("user");
      }
    }
  }, []);

  // Centralized Toast Notifications
  const addToast = (message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    
    // Auto remove after 3.5s
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const handleLogout = async () => {
    try {
      // Call logout endpoint (optional success but good practice)
      if (user?.token) {
        await fetch("/api/users/logout", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${user.token}`,
            "Content-Type": "application/json"
          }
        });
      }
    } catch (err) {
      console.error("Failed to call logout API:", err);
    } finally {
      setUser(null);
      localStorage.removeItem("user");
      addToast("Logged out successfully.", "success");
    }
  };

  return (
    <div className="app-container">
      {/* Toast Notification Mount */}
      <div className="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type} animate-fade-in`}>
            {t.type === "success" ? (
              <CheckSquare size={18} style={{ color: "var(--success)" }} />
            ) : (
              <BellRing size={18} style={{ color: "var(--danger)" }} />
            )}
            <span>{t.message}</span>
          </div>
        ))}
      </div>

      {!user ? (
        <Auth onAuthSuccess={handleAuthSuccess} addToast={addToast} />
      ) : (
        <>
          {/* Header Navigation */}
          <header 
            className="glass-card" 
            style={{ 
              padding: "1.25rem 2rem", 
              marginBottom: "2rem", 
              display: "flex", 
              justifyContent: "space-between", 
              alignItems: "center",
              flexWrap: "wrap",
              gap: "1rem"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <CalendarRange size={28} style={{ color: "var(--primary)" }} />
              <h1 style={{ fontSize: "1.5rem", fontWeight: 800, background: "linear-gradient(to right, #818cf8, #fb7185)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                TaskOwn
              </h1>
            </div>

            <nav style={{ display: "flex", gap: "1rem" }}>
              <button
                onClick={() => setActiveView("dashboard")}
                className={`btn ${activeView === "dashboard" ? "btn-primary" : "btn-secondary"} btn-sm`}
              >
                Today's Focus
              </button>
              <button
                onClick={() => setActiveView("master")}
                className={`btn ${activeView === "master" ? "btn-primary" : "btn-secondary"} btn-sm`}
              >
                Master Tasks
              </button>
            </nav>

            <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }} title={`Logged in as ${user.email}`}>
                <div style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  backgroundColor: "rgba(255,255,255,0.05)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "1px solid var(--border-color)"
                }}>
                  <UserIcon size={16} style={{ color: "var(--text-secondary)" }} />
                </div>
                <span style={{ fontSize: "0.9rem", fontWeight: 500, color: "var(--text-secondary)" }}>
                  {user.username}
                </span>
              </div>

              <button 
                onClick={handleLogout} 
                className="btn btn-secondary btn-sm"
                style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}
              >
                <LogOut size={15} /> Logout
              </button>
            </div>
          </header>

          {/* Core Body Container */}
          <main style={{ flexGrow: 1 }}>
            {activeView === "dashboard" ? (
              <Dashboard user={user} addToast={addToast} />
            ) : (
              <MasterTasks user={user} addToast={addToast} />
            )}
          </main>
        </>
      )}
    </div>
  );
}
