import React, { useState, useEffect, useCallback } from "react";
import { PlusCircle, Archive, RotateCcw, Trash2, Edit2, Check, X, Calendar, CheckSquare } from "lucide-react";

export default function MasterTasks({ user, addToast }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("active"); // active, archived

  // Create Task Form State
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newType, setNewType] = useState("daily"); // daily, special
  const [newSpecialDate, setNewSpecialDate] = useState("");
  const [creating, setCreating] = useState(false);

  // Edit Task State
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const fetchTasks = useCallback(async () => {
    try {
      const res = await fetch("/api/tasks", {
        headers: {
          "Authorization": `Bearer ${user.token}`,
          "Content-Type": "application/json"
        }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setTasks(data.tasks);
      }
    } catch (err) {
      addToast("Failed to fetch master tasks.", "danger");
    } finally {
      setLoading(false);
    }
  }, [user.token, addToast]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTitle) {
      addToast("Title is required.", "danger");
      return;
    }
    if (newType === "special" && !newSpecialDate) {
      addToast("Date is required for special tasks.", "danger");
      return;
    }

    setCreating(true);
    try {
      const payload = {
        title: newTitle,
        description: newDescription,
        type: newType,
        specialDate: newType === "special" ? new Date(newSpecialDate).toISOString() : undefined
      };

      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${user.token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to create task");
      }

      addToast("Master task created successfully!", "success");
      setNewTitle("");
      setNewDescription("");
      setNewType("daily");
      setNewSpecialDate("");
      fetchTasks();
    } catch (err) {
      addToast(err.message, "danger");
    } finally {
      setCreating(false);
    }
  };

  const handleArchiveTask = async (taskId) => {
    try {
      const res = await fetch(`/api/tasks/archive/${taskId}`, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${user.token}`,
          "Content-Type": "application/json"
        }
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to archive task");

      addToast("Task archived!", "success");
      fetchTasks();
    } catch (err) {
      addToast(err.message, "danger");
    }
  };

  const handleRestoreTask = async (taskId) => {
    try {
      const res = await fetch(`/api/tasks/restore/${taskId}`, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${user.token}`,
          "Content-Type": "application/json"
        }
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to restore task");

      addToast("Task restored to active list!", "success");
      fetchTasks();
    } catch (err) {
      addToast(err.message, "danger");
    }
  };

  const handleSoftDeleteTask = async (taskId) => {
    try {
      const res = await fetch(`/api/tasks/soft-delete/${taskId}`, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${user.token}`,
          "Content-Type": "application/json"
        }
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to delete task");

      addToast("Task deleted!", "success");
      fetchTasks();
    } catch (err) {
      addToast(err.message, "danger");
    }
  };

  const handleStartEdit = (task) => {
    setEditingTaskId(task._id);
    setEditTitle(task.title);
    setEditDescription(task.description);
  };

  const handleSaveEdit = async (taskId) => {
    if (!editTitle) {
      addToast("Title cannot be empty.", "danger");
      return;
    }

    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${user.token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: editTitle,
          description: editDescription
        })
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to update task");

      addToast("Task updated!", "success");
      setEditingTaskId(null);
      fetchTasks();
    } catch (err) {
      addToast(err.message, "danger");
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (activeTab === "active") {
      return !task.isArchived;
    } else {
      return task.isArchived;
    }
  });

  return (
    <div className="tasks-section animate-fade-in">
      {/* Left side: List of Master Tasks */}
      <div>
        <div className="tab-container">
          <button 
            className={`tab-btn ${activeTab === "active" ? "active" : ""}`}
            onClick={() => setActiveTab("active")}
          >
            Active Routines
          </button>
          <button 
            className={`tab-btn ${activeTab === "archived" ? "active" : ""}`}
            onClick={() => setActiveTab("archived")}
          >
            Archived
          </button>
        </div>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "3rem" }}>
            <div style={{
              border: "3px solid rgba(255, 255, 255, 0.1)",
              borderTop: "3px solid var(--primary)",
              borderRadius: "50%",
              width: "30px",
              height: "30px",
              animation: "spin 1s linear infinite"
            }}></div>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="glass-card" style={{ padding: "3rem", textAlign: "center", color: "var(--text-secondary)" }}>
            <CheckSquare size={36} style={{ marginBottom: "1rem", opacity: 0.5 }} />
            <p>No master tasks found in this tab.</p>
          </div>
        ) : (
          <div className="tasks-list">
            {filteredTasks.map((task) => (
              <div key={task._id} className={`glass-card task-item task-item-${task.type}`}>
                {editingTaskId === task._id ? (
                  <div style={{ flexGrow: 1, display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                    <input
                      type="text"
                      className="form-input"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      placeholder="Task Title"
                      autoFocus
                    />
                    <input
                      type="text"
                      className="form-input"
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      placeholder="Task Description"
                    />
                  </div>
                ) : (
                  <div className="task-details">
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.25rem" }}>
                      <span className="task-title" style={{ textDecoration: task.isArchived ? "line-through" : "none", opacity: task.isArchived ? 0.7 : 1 }}>
                        {task.title}
                      </span>
                      <span className={`badge badge-${task.type}`}>{task.type}</span>
                      {task.type === "special" && task.specialDate && (
                        <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                          <Calendar size={12} />
                          {new Date(task.specialDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    <p className="task-description">{task.description || "No description."}</p>
                  </div>
                )}

                <div className="task-actions">
                  {editingTaskId === task._id ? (
                    <>
                      <button 
                        onClick={() => handleSaveEdit(task._id)}
                        className="btn-icon btn-icon-success"
                        title="Save Changes"
                      >
                        <Check size={16} />
                      </button>
                      <button 
                        onClick={() => setEditingTaskId(null)}
                        className="btn-icon btn-icon-danger"
                        title="Cancel Edit"
                      >
                        <X size={16} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button 
                        onClick={() => handleStartEdit(task)}
                        className="btn-icon"
                        title="Edit Master Task"
                      >
                        <Edit2 size={15} />
                      </button>

                      {task.isArchived ? (
                        <button 
                          onClick={() => handleRestoreTask(task._id)}
                          className="btn-icon btn-icon-success"
                          title="Restore Task"
                        >
                          <RotateCcw size={15} />
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleArchiveTask(task._id)}
                          className="btn-icon"
                          title="Archive Task"
                        >
                          <Archive size={15} />
                        </button>
                      )}

                      <button 
                        onClick={() => handleSoftDeleteTask(task._id)}
                        className="btn-icon btn-icon-danger"
                        title="Delete Task"
                      >
                        <Trash2 size={15} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right side: Creation Form */}
      <div>
        <div className="glass-card" style={{ padding: "1.75rem" }}>
          <h3 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "1.25rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <PlusCircle size={20} style={{ color: "var(--primary)" }} /> New Master Task
          </h3>

          <form onSubmit={handleCreateTask}>
            <div className="form-group">
              <label className="form-label">Task Title</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Gym Workout"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Description (Optional)</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Cardio and squats"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Task Type</label>
              <select
                className="form-input"
                style={{ appearance: "none" }}
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
              >
                <option value="daily" style={{ background: "var(--bg-secondary)" }}>Daily (Repeats Daily)</option>
                <option value="special" style={{ background: "var(--bg-secondary)" }}>Special (Single Instance)</option>
              </select>
            </div>

            {newType === "special" && (
              <div className="form-group animate-fade-in">
                <label className="form-label">Scheduled Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={newSpecialDate}
                  onChange={(e) => setNewSpecialDate(e.target.value)}
                />
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: "100%", marginTop: "1rem" }}
              disabled={creating}
            >
              {creating ? "Creating..." : "Add Master Task"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
