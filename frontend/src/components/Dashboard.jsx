import React, { useState, useEffect, useCallback } from "react";
import { CheckCircle2, ListTodo, AlertCircle, Calendar, RefreshCw } from "lucide-react";

export default function Dashboard({ user, addToast }) {
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0 });
  const [todayTasks, setTodayTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const headers = {
        "Authorization": `Bearer ${user.token}`,
        "Content-Type": "application/json"
      };

      // Fetch stats
      const statsRes = await fetch("/api/tasks/dashboard", { headers });
      const statsData = await statsRes.json();

      // Fetch today's tasks
      const tasksRes = await fetch("/api/tasks/today", { headers });
      const tasksData = await tasksRes.json();

      if (statsRes.ok && statsData.success) {
        setStats(statsData.data);
      }
      if (tasksRes.ok && tasksData.success) {
        setTodayTasks(tasksData.tasks);
      }
    } catch (err) {
      addToast("Failed to fetch dashboard data.", "danger");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user.token, addToast]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboardData(true);
  };

  const handleCompleteTask = async (taskInstanceId) => {
    try {
      const res = await fetch(`/api/tasks/complete/${taskInstanceId}`, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${user.token}`,
          "Content-Type": "application/json"
        }
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to complete task");
      }

      addToast("Task completed!", "success");
      
      // Update local state temporarily for animation, then refetch
      setTodayTasks(prev => prev.filter(t => t._id !== taskInstanceId));
      fetchDashboardData(true);
    } catch (err) {
      addToast(err.message, "danger");
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "40vh" }}>
        <div style={{
          border: "4px solid rgba(255, 255, 255, 0.1)",
          borderTop: "4px solid var(--primary)",
          borderRadius: "50%",
          width: "40px",
          height: "40px",
          animation: "spin 1s linear infinite"
        }}></div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Dashboard Summary Stats */}
      <div className="dashboard-grid">
        <div className="glass-card stat-card">
          <div className="stat-icon total">
            <ListTodo size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">Total Generated</span>
          </div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-icon pending" style={{ backgroundColor: "rgba(245, 158, 11, 0.1)", color: "#fbbf24", border: "1px solid rgba(245, 158, 11, 0.2)" }}>
            <Calendar size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.pending}</span>
            <span className="stat-label">Pending Today</span>
          </div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-icon completed">
            <CheckCircle2 size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.completed}</span>
            <span className="stat-label">Completed Tasks</span>
          </div>
        </div>
      </div>

      <div className="tasks-section">
        {/* Left Side: Today's Tasks */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <h3 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Today's Focus</h3>
            <button 
              onClick={handleRefresh} 
              className="btn-icon" 
              title="Refresh Tasks"
              disabled={refreshing}
            >
              <RefreshCw size={18} className={refreshing ? "spin-animation" : ""} />
              <style>{`
                .spin-animation {
                  animation: spin 1s linear infinite;
                }
              `}</style>
            </button>
          </div>

          {todayTasks.length === 0 ? (
            <div className="glass-card" style={{ padding: "3rem", textAlign: "center", color: "var(--text-secondary)" }}>
              <CheckCircle2 size={48} style={{ color: "var(--success)", marginBottom: "1rem", opacity: 0.8 }} />
              <h4 style={{ color: "var(--text-primary)", marginBottom: "0.5rem", fontWeight: 600 }}>All Caught Up!</h4>
              <p style={{ fontSize: "0.9rem", maxWidth: "400px", margin: "0 auto" }}>
                You have completed all generated tasks for today. Create or reactivate tasks in the **Master Tasks** tab to build your routine!
              </p>
            </div>
          ) : (
            <div className="tasks-list">
              {todayTasks.map((instance) => {
                const task = instance.task;
                if (!task) return null; // Avoid crash if master task got permanently deleted
                
                return (
                  <div 
                    key={instance._id} 
                    className={`glass-card task-item task-item-${task.type}`}
                  >
                    <div className="task-details">
                      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.25rem" }}>
                        <span className="task-title">{task.title}</span>
                        <span className={`badge badge-${task.type}`}>
                          {task.type}
                        </span>
                      </div>
                      <p className="task-description">{task.description || "No description provided."}</p>
                    </div>

                    <div className="task-actions">
                      <button
                        onClick={() => handleCompleteTask(instance._id)}
                        className="btn btn-primary btn-sm"
                        style={{
                          backgroundColor: "var(--success)",
                          boxShadow: "0 4px 12px 0 rgba(16, 185, 129, 0.2)"
                        }}
                      >
                        <CheckCircle2 size={16} /> Complete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side: Quick Instructions / Tips */}
        <div className="glass-card" style={{ padding: "1.5rem", height: "fit-content" }}>
          <h4 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <AlertCircle size={18} style={{ color: "var(--primary)" }} /> How it works
          </h4>
          <ul style={{ 
            listStyle: "none", 
            padding: 0, 
            fontSize: "0.9rem", 
            color: "var(--text-secondary)",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem"
          }}>
            <li>
              ✨ <strong>Daily Tasks</strong> automatically spawn a new pending checklist item every day.
            </li>
            <li>
              📅 <strong>Special Tasks</strong> only spawn a checklist item on their scheduled calendar date.
            </li>
            <li>
              📈 Completing today's focus items increments your dashboard metrics in real time.
            </li>
            <li>
              ⚙️ Visit the <strong>Master Tasks</strong> tab to add new tasks, edit descriptions, archive, or permanently delete tasks.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
