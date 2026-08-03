import React, { useEffect, useState } from "react";
import { useTasks } from "../../hooks/useTasks";
import { useForm } from "react-hook-form";
import Card, { CardContent } from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Dialog from "../../components/ui/Dialog";
import { Skeleton } from "../../components/ui/Skeleton";
import {
  Plus,
  Edit2,
  Archive,
  RefreshCw,
  Trash2,
  Calendar,
  Inbox,
  Filter,
  Search,
} from "lucide-react";

export const ManageTasks = () => {
  const {
    masterTasks,
    loadingMaster,
    fetchMasterTasks,
    createMasterTask,
    updateMasterTask,
    archiveMasterTask,
    restoreMasterTask,
    permanentDeleteMasterTask,
  } = useTasks();

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all"); // all, daily, special
  const [archiveFilter, setArchiveFilter] = useState("active"); // active, archived

  // Dialog / Modal states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [confirmDeleteTask, setConfirmDeleteTask] = useState(null);

  // Forms
  const {
    register: createRegister,
    handleSubmit: handleCreateSubmit,
    watch: createWatch,
    reset: resetCreate,
    formState: { errors: createErrors, isSubmitting: createSubmitting },
  } = useForm();

  const {
    register: editRegister,
    handleSubmit: handleEditSubmit,
    watch: editWatch,
    setValue: setEditValue,
    formState: { errors: editErrors, isSubmitting: editSubmitting },
  } = useForm();

  const selectedCreateType = createWatch("type", "daily");
  const selectedEditType = editWatch("type", "daily");

  useEffect(() => {
    fetchMasterTasks();
  }, [fetchMasterTasks]);

  // Sync editing task form values when editing task is selected
  useEffect(() => {
    if (editingTask) {
      setEditValue("title", editingTask.title);
      setEditValue("description", editingTask.description);
      setEditValue("type", editingTask.type);
      if (editingTask.type === "special" && editingTask.specialDate) {
        const formattedDate = new Date(editingTask.specialDate)
          .toISOString()
          .split("T")[0];
        setEditValue("specialDate", formattedDate);
      }
    }
  }, [editingTask, setEditValue]);

  // Create Task Action
  const onCreateTask = async (data) => {
    try {
      const taskData = {
        title: data.title,
        description: data.description || "",
        type: data.type,
      };
      if (data.type === "special") {
        taskData.specialDate = new Date(data.specialDate).toISOString();
      }
      await createMasterTask(taskData);
      setIsCreateOpen(false);
      resetCreate();
    } catch (err) {
      console.error(err);
    }
  };

  // Edit Task Action
  const onEditTask = async (data) => {
    if (!editingTask) return;
    try {
      const taskData = {
        title: data.title,
        description: data.description || "",
        type: data.type,
      };
      if (data.type === "special") {
        taskData.specialDate = new Date(data.specialDate).toISOString();
      }
      await updateMasterTask(editingTask._id, taskData);
      setEditingTask(null);
    } catch (err) {
      console.error(err);
    }
  };

  // Confirm Delete Action
  const onDeleteConfirm = async () => {
    if (!confirmDeleteTask) return;
    try {
      await permanentDeleteMasterTask(confirmDeleteTask._id);
      setConfirmDeleteTask(null);
    } catch (err) {
      console.error(err);
    }
  };

  // Filter Tasks list
  const filteredTasks = masterTasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      task.description.toLowerCase().includes(search.toLowerCase());

    const matchesType = typeFilter === "all" || task.type === typeFilter;

    const matchesArchive =
      archiveFilter === "archived" ? task.isArchived : !task.isArchived;

    return matchesSearch && matchesType && matchesArchive;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-950 dark:text-white m-0">
            Manage Master Tasks
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Configure repeating daily templates and special tasks here.
          </p>
        </div>
        <Button
          onClick={() => setIsCreateOpen(true)}
          className="flex items-center space-x-2 rounded-xl"
        >
          <Plus size={18} />
          <span>New Task Template</span>
        </Button>
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Search templates..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-800 bg-white dark:bg-[#16171d] text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-colors"
          />
          <Search
            className="absolute left-3.5 top-[13px] text-gray-400 dark:text-gray-600"
            size={18}
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          {/* Type Filter */}
          <div className="relative">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="pl-9 pr-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-800 bg-white dark:bg-[#16171d] text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 cursor-pointer appearance-none min-w-[130px]"
            >
              <option value="all">All Types</option>
              <option value="daily">Daily Only</option>
              <option value="special">Special Only</option>
            </select>
            <Filter
              className="absolute left-3 top-[13px] text-gray-400 dark:text-gray-600 pointer-events-none"
              size={16}
            />
          </div>

          {/* Archive status toggle buttons */}
          <div className="bg-gray-200/50 dark:bg-gray-800/50 p-1 rounded-xl flex gap-1 border border-white/5">
            <button
              onClick={() => setArchiveFilter("active")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                archiveFilter === "active"
                  ? "bg-purple-600 text-white shadow-sm"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              Active
            </button>
            <button
              onClick={() => setArchiveFilter("archived")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                archiveFilter === "archived"
                  ? "bg-purple-600 text-white shadow-sm"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              Archived
            </button>
          </div>
        </div>
      </div>

      {/* Task Cards Grid */}
      {loadingMaster ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass rounded-xl p-5 space-y-3 animate-pulse">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
            </div>
          ))}
        </div>
      ) : (
        <>
          {filteredTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-4 glass rounded-2xl border border-dashed border-gray-200 dark:border-gray-800 text-center">
              <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500 mb-4 border border-purple-500/20">
                <Inbox size={24} />
              </div>
              <h3 className="text-lg font-bold text-gray-950 dark:text-white">
                No templates found
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-sm">
                {search || typeFilter !== "all"
                  ? "Try resetting your search or filter values to view active items."
                  : "Create a repeating daily task or a one-shot special calendar task below."}
              </p>
              {!search && typeFilter === "all" && (
                <Button
                  onClick={() => setIsCreateOpen(true)}
                  className="mt-4 rounded-xl"
                >
                  Create Your First Template
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredTasks.map((task) => (
                <Card
                  key={task._id}
                  className={`border border-white/5 flex flex-col justify-between ${
                    task.isArchived ? "opacity-65" : ""
                  }`}
                >
                  <CardContent className="space-y-4">
                    {/* Header: Title and Type badge */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold uppercase tracking-wider mb-2 ${
                            task.type === "daily"
                              ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20"
                              : "bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20"
                          }`}
                        >
                          {task.type}
                        </span>
                        <h3 className="text-lg font-bold text-gray-950 dark:text-white truncate">
                          {task.title}
                        </h3>
                      </div>

                      {/* Display dates for Special type */}
                      {task.type === "special" && task.specialDate && (
                        <div className="flex items-center space-x-1.5 text-xs font-medium text-orange-600 dark:text-orange-400 bg-orange-500/10 px-2.5 py-1 rounded-lg border border-orange-500/25">
                          <Calendar size={12} />
                          <span>
                            {new Date(task.specialDate).toLocaleDateString(
                              undefined,
                              { month: "short", day: "numeric" }
                            )}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Description */}
                    <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-3">
                      {task.description || "No description template provided."}
                    </p>

                    {/* Footer Actions */}
                    <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-800/80 pt-3.5 mt-2">
                      <span className="text-xs text-gray-400 dark:text-gray-500">
                        Created: {new Date(task.createdAt).toLocaleDateString()}
                      </span>

                      <div className="flex items-center space-x-1">
                        {/* Edit Button */}
                        <button
                          onClick={() => setEditingTask(task)}
                          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors cursor-pointer"
                          title="Edit Template"
                        >
                          <Edit2 size={16} />
                        </button>

                        {/* Archive / Restore Button */}
                        {task.isArchived ? (
                          <button
                            onClick={() => restoreMasterTask(task._id)}
                            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-purple-600 dark:text-purple-400 hover:text-purple-700 transition-colors cursor-pointer"
                            title="Restore Task Template"
                          >
                            <RefreshCw size={16} />
                          </button>
                        ) : (
                          <button
                            onClick={() => archiveMasterTask(task._id)}
                            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors cursor-pointer"
                            title="Archive Task Template"
                          >
                            <Archive size={16} />
                          </button>
                        )}

                        {/* Delete Button */}
                        <button
                          onClick={() => setConfirmDeleteTask(task)}
                          className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 text-red-500 hover:text-red-700 transition-colors cursor-pointer"
                          title="Permanently Delete Template"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {/* Create Dialog */}
      <Dialog
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create Master Task"
      >
        <form onSubmit={handleCreateSubmit(onCreateTask)} className="space-y-4">
          <Input
            label="Template Title"
            placeholder="e.g. Gym Workout"
            error={createErrors.title}
            {...createRegister("title", { required: "Title is required" })}
          />

          <div className="flex flex-col space-y-1.5">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Description
            </label>
            <textarea
              placeholder="Detailed instructions or description..."
              rows={3}
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 dark:border-gray-800 bg-white dark:bg-[#16171d] text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-colors"
              {...createRegister("description")}
            />
          </div>

          <div className="flex flex-col space-y-1.5">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Task Recurrence Type
            </label>
            <select
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 dark:border-gray-800 bg-white dark:bg-[#16171d] text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 cursor-pointer"
              {...createRegister("type", { required: true })}
            >
              <option value="daily">Daily Repeating</option>
              <option value="special">Special Date Specific</option>
            </select>
          </div>

          {selectedCreateType === "special" && (
            <Input
              label="Select Date"
              type="date"
              error={createErrors.specialDate}
              {...createRegister("specialDate", {
                required: "Date is required for special tasks",
              })}
            />
          )}

          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100 dark:border-gray-800">
            <Button
              variant="outline"
              onClick={() => setIsCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={createSubmitting}>
              Create Task
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        isOpen={!!editingTask}
        onClose={() => setEditingTask(null)}
        title="Edit Master Task"
      >
        <form onSubmit={handleEditSubmit(onEditTask)} className="space-y-4">
          <Input
            label="Template Title"
            error={editErrors.title}
            {...editRegister("title", { required: "Title is required" })}
          />

          <div className="flex flex-col space-y-1.5">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Description
            </label>
            <textarea
              placeholder="Detailed instructions or description..."
              rows={3}
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 dark:border-gray-800 bg-white dark:bg-[#16171d] text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-colors"
              {...editRegister("description")}
            />
          </div>

          <div className="flex flex-col space-y-1.5">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Task Recurrence Type
            </label>
            <select
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 dark:border-gray-800 bg-white dark:bg-[#16171d] text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 cursor-pointer"
              {...editRegister("type", { required: true })}
            >
              <option value="daily">Daily Repeating</option>
              <option value="special">Special Date Specific</option>
            </select>
          </div>

          {selectedEditType === "special" && (
            <Input
              label="Select Date"
              type="date"
              error={editErrors.specialDate}
              {...editRegister("specialDate", {
                required: "Date is required for special tasks",
              })}
            />
          )}

          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100 dark:border-gray-800">
            <Button
              variant="outline"
              onClick={() => setEditingTask(null)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={editSubmitting}>
              Save Changes
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Delete Confirmation Alert Dialog */}
      <Dialog
        isOpen={!!confirmDeleteTask}
        onClose={() => setConfirmDeleteTask(null)}
        title="Confirm Permanent Deletion"
        className="max-w-sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Are you sure you want to permanently delete the template{" "}
            <strong>"{confirmDeleteTask?.title}"</strong>? This will permanently
            remove all generated instances of this task and cannot be undone.
          </p>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => setConfirmDeleteTask(null)}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={onDeleteConfirm}>
              Permanently Delete
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
};
export default ManageTasks;
