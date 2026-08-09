import React, { useState, useEffect } from "react";
import {
  getMasterTasks,
  createTask,
  updateTask,
  deleteTask,
  archiveTask,
  restoreTask,
  softDeleteTask,
} from "../api/task.api";
import { useToast } from "../context/ToastContext";
import {
  Plus,
  Edit2,
  Trash2,
  Archive,
  RefreshCw,
  X,
  AlertCircle,
  FileText,
  Calendar,
  Layers,
  CheckCircle,
} from "lucide-react";

const MasterTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("active"); // active, archived

  // Modal control states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null); // null means creating

  // Form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("daily");
  const [specialDate, setSpecialDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Deletion confirm modal
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const { success, error, warning } = useToast();

  const fetchMasterTasks = async () => {
    try {
      setLoading(true);
      const data = await getMasterTasks();
      // data: { success: true, tasks: [...] }
      setTasks(data.tasks || []);
    } catch (err) {
      console.error(err);
      error("Failed to fetch master tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMasterTasks();
  }, []);

  const openCreateModal = () => {
    setEditingTask(null);
    setTitle("");
    setDescription("");
    setType("daily");
    setSpecialDate("");
    setIsModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setType(task.type);
    if (task.specialDate) {
      // Format specialDate to local date-time string input format (YYYY-MM-DDTHH:MM)
      const dateObj = new Date(task.specialDate);
      const localString = new Date(dateObj.getTime() - dateObj.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
      setSpecialDate(localString);
    } else {
      setSpecialDate("");
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      error("Title is required");
      return;
    }

    if (type === "special" && !specialDate) {
      error("Special Date is required for non-recurring tasks");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        title,
        description,
        type,
        specialDate: type === "special" ? new Date(specialDate).toISOString() : undefined,
      };

      if (editingTask) {
        const response = await updateTask(editingTask._id, payload);
        success("Master task updated successfully");
        setTasks((prev) =>
          prev.map((t) => (t._id === editingTask._id ? response.task : t))
        );
      } else {
        const response = await createTask(payload);
        success("Master task created successfully!");
        setTasks((prev) => [response.task, ...prev]);
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || "Operation failed";
      error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleArchive = async (id, isCurrentlyArchived) => {
    try {
      if (isCurrentlyArchived) {
        await restoreTask(id);
        success("Task restored to Active list");
        setTasks((prev) =>
          prev.map((t) => (t._id === id ? { ...t, isArchived: false } : t))
        );
      } else {
        await archiveTask(id);
        success("Task moved to Archived list");
        setTasks((prev) =>
          prev.map((t) => (t._id === id ? { ...t, isArchived: true } : t))
        );
      }
    } catch (err) {
      console.error(err);
      error("Failed to archive/restore task");
    }
  };

  const handleDeleteTrigger = (id) => {
    setDeleteConfirmId(id);
  };

  const confirmDelete = async () => {
    if (!deleteConfirmId) return;

    try {
      await deleteTask(deleteConfirmId);
      success("Master task and all related occurrences deleted");
      setTasks((prev) => prev.filter((t) => t._id !== deleteConfirmId));
    } catch (err) {
      console.error(err);
      error("Failed to delete task");
    } finally {
      setDeleteConfirmId(null);
    }
  };

  // Filter tasks based on selected tab
  const filteredTasks = tasks.filter((t) => {
    if (activeTab === "active") {
      return !t.isArchived;
    } else {
      return t.isArchived;
    }
  });

  return (
    <div className="space-y-6">
      {/* Header and Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/60 pb-5">
        <div>
          <div className="flex items-center gap-2 text-violet-400 font-medium text-sm font-mono uppercase tracking-wider mb-1">
            <Layers className="h-4 w-4" />
            <span>Master Task Blueprint Library</span>
          </div>
          <h1 className="font-outfit text-3xl font-extrabold text-white leading-none m-0">
            Task Configuration
          </h1>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-medium text-sm py-2.5 px-4 rounded-xl transition-all shadow-md shadow-violet-500/10 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="h-4.5 w-4.5" />
          Create Task Blueprint
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800">
        {[
          { id: "active", label: "Activeblueprints" },
          { id: "archived", label: "Archived Blueprints" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`font-outfit text-sm font-semibold px-5 py-3 border-b-2 transition-all cursor-pointer ${
              activeTab === tab.id
                ? "border-violet-500 text-violet-400 font-bold"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Blueprints Display */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="h-10 w-10 text-violet-500 animate-spin border-4 border-violet-500 border-t-transparent rounded-full"></div>
          <p className="mt-4 text-slate-400 text-sm font-outfit">Loading master tasks...</p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="glass rounded-2xl border border-slate-800/80 p-12 text-center flex flex-col items-center justify-center">
          <div className="h-16 w-16 rounded-2xl bg-slate-900 flex items-center justify-center text-slate-600 border border-slate-800 mb-4">
            <FileText className="h-8 w-8" />
          </div>
          <h3 className="font-outfit text-xl font-bold text-white mb-2">
            No Task Blueprints
          </h3>
          <p className="font-sans text-slate-400 text-sm max-w-sm">
            {activeTab === "active"
              ? "You haven't configured any active tasks yet. Click the create button to configure your first blueprint!"
              : "No archived task blueprints. Move active blueprints here if you want to stop generating occurrences temporarily."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredTasks.map((task) => {
            const isDaily = task.type === "daily";
            return (
              <div
                key={task._id}
                className="glass rounded-2xl border border-slate-800/80 p-5 flex flex-col justify-between hover:border-slate-700/60 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-outfit font-semibold text-lg text-slate-100 leading-tight">
                      {task.title}
                    </h3>
                    <span
                      className={`text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full border shrink-0 ${
                        isDaily
                          ? "bg-violet-950/20 text-violet-400 border-violet-800/30"
                          : "bg-pink-950/20 text-pink-400 border-pink-800/30"
                      }`}
                    >
                      {task.type}
                    </span>
                  </div>

                  <p className="text-slate-400 text-sm leading-relaxed min-h-[40px]">
                    {task.description || "No description provided."}
                  </p>

                  {!isDaily && task.specialDate && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>
                        Run Date: {new Date(task.specialDate).toLocaleDateString()} at{" "}
                        {new Date(task.specialDate).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  )}
                </div>

                {/* Operations */}
                <div className="flex items-center justify-between border-t border-slate-800/60 mt-4 pt-3 text-slate-400">
                  <span className="text-[10px] text-slate-500 uppercase font-mono">
                    Created {new Date(task.createdAt).toLocaleDateString()}
                  </span>
                  
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openEditModal(task)}
                      className="p-2 rounded-lg hover:bg-slate-800/60 hover:text-white transition-colors cursor-pointer"
                      title="Edit task config"
                    >
                      <Edit2 className="h-4.5 w-4.5" />
                    </button>
                    
                    <button
                      onClick={() => handleArchive(task._id, task.isArchived)}
                      className={`p-2 rounded-lg hover:bg-slate-800/60 transition-colors cursor-pointer ${
                        task.isArchived ? "text-violet-400 hover:text-violet-300" : "hover:text-slate-200"
                      }`}
                      title={task.isArchived ? "Restore task to active" : "Archive task"}
                    >
                      {task.isArchived ? (
                        <RefreshCw className="h-4.5 w-4.5" />
                      ) : (
                        <Archive className="h-4.5 w-4.5" />
                      )}
                    </button>
                    
                    <button
                      onClick={() => handleDeleteTrigger(task._id)}
                      className="p-2 rounded-lg hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                      title="Delete task blueprint"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal - Create/Edit Master Task */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          />
          <div className="relative glass w-full max-w-lg rounded-2xl border border-slate-800 p-6 md:p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="font-outfit text-2xl font-bold text-white mb-6">
              {editingTask ? "Modify Blueprint" : "Create Blueprint"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4 font-sans text-sm">
              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Blueprint Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-950/60 border border-slate-800 focus:border-violet-500/80 rounded-xl py-2.5 px-4 text-slate-100 focus:outline-none"
                  placeholder="e.g. Morning Meditation"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Detailed Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full h-24 bg-slate-950/60 border border-slate-800 focus:border-violet-500/80 rounded-xl py-2.5 px-4 text-slate-100 focus:outline-none resize-none"
                  placeholder="Provide checklist items or context..."
                />
              </div>

              {/* Type Select */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Recurrence Model
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-slate-950/60 border border-slate-800 focus:border-violet-500/80 rounded-xl py-2.5 px-4 text-slate-100 focus:outline-none"
                  disabled={!!editingTask} // Type change disabled on edit
                >
                  <option value="daily">Daily Recurrence (Every Midnight)</option>
                  <option value="special">Special Occurrence (One-Off Scheduled)</option>
                </select>
                {editingTask && (
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Recurrence models cannot be modified on saved blueprints. Create a new blueprint instead.
                  </span>
                )}
              </div>

              {/* Special Date (conditional) */}
              {type === "special" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Scheduled Run Time
                  </label>
                  <input
                    type="datetime-local"
                    value={specialDate}
                    onChange={(e) => setSpecialDate(e.target.value)}
                    className="w-full bg-slate-950/60 border border-slate-800 focus:border-violet-500/80 rounded-xl py-2.5 px-4 text-slate-100 focus:outline-none"
                    required
                  />
                </div>
              )}

              {/* Submit Buttons */}
              <div className="flex gap-3 justify-end pt-4 mt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-800 text-slate-300 hover:bg-slate-800/40 font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-medium py-2.5 px-6 rounded-xl transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? "Saving..." : editingTask ? "Save Blueprint" : "Build Blueprint"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal - Deletion */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            onClick={() => setDeleteConfirmId(null)}
          />
          <div className="relative glass w-full max-w-sm rounded-2xl border border-slate-800 p-6 text-center shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 mb-4">
              <AlertCircle className="h-6 w-6" />
            </div>
            
            <h3 className="font-outfit text-lg font-bold text-white mb-2">
              Destroy Blueprint?
            </h3>
            
            <p className="font-sans text-slate-400 text-sm mb-6 leading-relaxed">
              This action permanently destroys this master blueprint and deletes all history of its completed occurrences from your system. This cannot be undone.
            </p>

            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 rounded-lg border border-slate-800 text-slate-300 hover:bg-slate-800/40 text-sm font-medium transition-colors cursor-pointer"
              >
                Go Back
              </button>
              <button
                onClick={confirmDelete}
                className="bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium px-5 py-2 rounded-lg transition-colors cursor-pointer"
              >
                Destroy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MasterTasks;
