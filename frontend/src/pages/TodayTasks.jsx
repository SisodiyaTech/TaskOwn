import React, { useState, useEffect } from "react";
import { getTodayTasks, completeTask, createTask } from "../api/task.api";
import { useToast } from "../context/ToastContext";
import { CheckCircle2, Circle, CalendarDays, Loader2, Sparkles, Filter, Search, Plus, X } from "lucide-react";

const TodayTasks = () => {
  const [instances, setInstances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [completingId, setCompletingId] = useState(null);
  const [filterType, setFilterType] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const { success, error } = useToast();

  // Form states for quick add task
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("daily");
  const [specialDate, setSpecialDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const data = await getTodayTasks();
      // data: { success: true, count: N, tasks: [...] }
      setInstances(data.tasks || []);
    } catch (err) {
      console.error(err);
      error("Failed to load today's tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleComplete = async (instanceId) => {
    try {
      setCompletingId(instanceId);
      await completeTask(instanceId);
      success("Task completed! Keep it up.");
      
      // Animate removal from UI
      setInstances((prev) => prev.filter((inst) => inst._id !== instanceId));
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || "Failed to complete task";
      error(msg);
    } finally {
      setCompletingId(null);
    }
  };

  const handleCreateTask = async (e) => {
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

      await createTask(payload);
      success("Task created successfully!");
      setIsModalOpen(false);

      // Reset form
      setTitle("");
      setDescription("");
      setType("daily");
      setSpecialDate("");

      // Refetch to trigger catch-up generation for the new task blueprint
      await fetchTasks();
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || "Failed to create task";
      error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Format today's date
  const todayFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Filters & Search
  const filteredInstances = instances.filter((inst) => {
    const matchesSearch = inst.task?.title
      ?.toLowerCase()
      ?.includes(searchQuery.toLowerCase());
    
    if (filterType === "all") return matchesSearch;
    return inst.task?.type === filterType && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/60 pb-5">
        <div>
          <div className="flex items-center gap-2 text-violet-400 font-medium text-sm font-mono uppercase tracking-wider mb-1">
            <CalendarDays className="h-4 w-4" />
            <span>Today's Focus</span>
          </div>
          <h1 className="font-outfit text-3xl font-extrabold text-white leading-none m-0">
            {todayFormatted}
          </h1>
        </div>
        
        <div className="flex items-center gap-3 self-start md:self-auto">
          {/* Quick Add Button */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-medium text-xs py-2.5 px-4.5 rounded-xl transition-all shadow-md shadow-violet-500/10 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Task
          </button>

          {/* Quick status pill */}
          <div className="glass px-4 py-2 rounded-xl flex items-center gap-2 border border-slate-800">
            <Sparkles className="h-4 w-4 text-violet-400" />
            <span className="text-xs font-medium text-slate-300">
              {instances.length === 0 
                ? "All done!" 
                : `${instances.length} pending`}
            </span>
          </div>
        </div>
      </div>

      {/* Controls Bar: Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-slate-900/40 p-3 rounded-2xl border border-slate-800/60">
        {/* Search */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search pending tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950/40 border border-slate-800 hover:border-slate-700/80 focus:border-violet-500/80 rounded-xl py-2 pl-9 pr-4 text-slate-100 placeholder-slate-500 focus:outline-none text-sm transition-all"
          />
        </div>

        {/* Filter type tabs */}
        <div className="flex bg-slate-950/60 p-1 rounded-xl border border-slate-800/80 self-stretch sm:self-auto">
          {[
            { id: "all", label: "All" },
            { id: "daily", label: "Daily" },
            { id: "special", label: "Special" },
          ].map((type) => (
            <button
              key={type.id}
              onClick={() => setFilterType(type.id)}
              className={`flex-1 sm:flex-initial text-xs font-semibold px-4 py-1.5 rounded-lg transition-all cursor-pointer ${
                filterType === type.id
                  ? "bg-violet-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-10 w-10 text-violet-500 animate-spin" />
          <p className="mt-4 text-slate-400 text-sm font-outfit">Generating and fetching today's list...</p>
        </div>
      ) : filteredInstances.length === 0 ? (
        <div className="glass rounded-2xl border border-slate-800/80 p-12 text-center flex flex-col items-center justify-center">
          <div className="h-16 w-16 rounded-2xl bg-slate-900 flex items-center justify-center text-violet-400 border border-slate-800 mb-4">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h3 className="font-outfit text-xl font-bold text-white mb-2">
            No Pending Tasks
          </h3>
          <p className="font-sans text-slate-400 text-sm max-w-sm">
            {searchQuery 
              ? "No tasks match your search criteria. Try modifying your filters."
              : "Everything is completed, or there are no tasks active. Create recurring daily tasks or add special scheduled tasks in the 'Master Tasks' view!"}
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filteredInstances.map((inst) => {
            const isCompleting = completingId === inst._id;
            const isDaily = inst.task?.type === "daily";
            
            return (
              <div
                key={inst._id}
                className="glass glass-card-hover rounded-2xl border border-slate-800/80 p-5 flex items-start justify-between gap-4 transition-all"
              >
                <div className="flex items-start gap-4">
                  {/* Circle Checkbox Trigger */}
                  <button
                    onClick={() => handleComplete(inst._id)}
                    disabled={isCompleting}
                    className="mt-1 text-slate-500 hover:text-violet-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
                    title="Mark task completed"
                  >
                    {isCompleting ? (
                      <Loader2 className="h-6 w-6 animate-spin text-violet-500" />
                    ) : (
                      <Circle className="h-6 w-6" />
                    )}
                  </button>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-outfit font-semibold text-lg text-slate-100 leading-tight">
                        {inst.task?.title}
                      </h3>
                      <span
                        className={`text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full border ${
                          isDaily
                            ? "bg-violet-950/30 text-violet-400 border-violet-800/40"
                            : "bg-pink-950/30 text-pink-400 border-pink-800/40"
                        }`}
                      >
                        {inst.task?.type}
                      </span>
                    </div>

                    <p className="text-slate-400 text-sm leading-relaxed max-w-2xl">
                      {inst.task?.description || "No description provided."}
                    </p>

                    {/* Meta info dates */}
                    {!isDaily && inst.task?.specialDate && (
                      <div className="text-xs text-slate-500 font-mono flex items-center gap-1 mt-1">
                        Scheduled for: {new Date(inst.task.specialDate).toLocaleDateString()} at {new Date(inst.task.specialDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal - Quick Create Task */}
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

            <h2 className="font-outfit text-2xl font-bold text-white mb-6 font-outfit">
              Add New Task
            </h2>

            <form onSubmit={handleCreateTask} className="space-y-4 font-sans text-sm">
              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Task Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-950/60 border border-slate-800 focus:border-violet-500/80 rounded-xl py-2.5 px-4 text-slate-100 focus:outline-none"
                  placeholder="e.g. Read 10 pages of book"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full h-24 bg-slate-950/60 border border-slate-800 focus:border-violet-500/80 rounded-xl py-2.5 px-4 text-slate-100 focus:outline-none resize-none"
                  placeholder="Add details, link resources or checklist items..."
                />
              </div>

              {/* Type Select */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Task Recurrence
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-slate-950/60 border border-slate-800 focus:border-violet-500/80 rounded-xl py-2.5 px-4 text-slate-100 focus:outline-none"
                >
                  <option value="daily">Daily Task (Recurs every midnight)</option>
                  <option value="special">Special Task (One-off scheduled date)</option>
                </select>
              </div>

              {/* Special Date (conditional) */}
              {type === "special" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Schedule Date & Time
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
                  {isSubmitting ? "Creating..." : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TodayTasks;
