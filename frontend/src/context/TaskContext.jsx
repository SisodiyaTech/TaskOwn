import React, { createContext, useState, useCallback } from "react";
import toast from "react-hot-toast";
import apiClient from "../api/apiClient";

export const TaskContext = createContext(null);

export const TaskProvider = ({ children }) => {
  const [todayTasks, setTodayTasks] = useState([]);
  const [masterTasks, setMasterTasks] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({ total: 0, pending: 0, completed: 0 });
  const [loadingToday, setLoadingToday] = useState(false);
  const [loadingMaster, setLoadingMaster] = useState(false);
  const [loadingStats, setLoadingStats] = useState(false);

  // Fetch today's generated task instances
  const fetchTodayTasks = useCallback(async () => {
    setLoadingToday(true);
    try {
      const response = await apiClient.get("/tasks/today");
      if (response.data.success) {
        setTodayTasks(response.data.tasks);
      }
    } catch (error) {
      toast.error("Failed to load today's tasks.");
      console.error(error);
    } finally {
      setLoadingToday(false);
    }
  }, []);

  // Fetch all repeating & special master tasks (excluding soft-deleted)
  const fetchMasterTasks = useCallback(async () => {
    setLoadingMaster(true);
    try {
      const response = await apiClient.get("/tasks");
      if (response.data.success) {
        setMasterTasks(response.data.tasks);
      }
    } catch (error) {
      toast.error("Failed to load master tasks.");
      console.error(error);
    } finally {
      setLoadingMaster(false);
    }
  }, []);

  // Fetch dashboard statistics
  const fetchDashboardStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const response = await apiClient.get("/tasks/dashboard");
      if (response.data.success) {
        setDashboardStats(response.data.data);
      }
    } catch (error) {
      console.error("Failed to load dashboard stats:", error);
    } finally {
      setLoadingStats(false);
    }
  }, []);

  // Mark task instance as complete
  const completeTaskInstance = useCallback(async (instanceId) => {
    try {
      const response = await apiClient.patch(`/tasks/complete/${instanceId}`);
      if (response.data.success) {
        toast.success("Task completed!");
        // Update local tasks list without requiring refetch
        setTodayTasks((prev) =>
          prev.filter((t) => t._id !== instanceId)
        );
        // Increment completed in dashboardStats locally
        setDashboardStats((prev) => ({
          ...prev,
          pending: Math.max(0, prev.pending - 1),
          completed: prev.completed + 1,
        }));
        
        // Return success to component for animations
        return true;
      }
    } catch (error) {
      toast.error(error.message || "Failed to complete task.");
      console.error(error);
    }
    return false;
  }, []);

  // Create a new repeating/special task
  const createMasterTask = useCallback(async (taskData) => {
    try {
      const response = await apiClient.post("/tasks", taskData);
      if (response.data.success) {
        toast.success("Task created successfully!");
        const newTask = response.data.task;
        setMasterTasks((prev) => [newTask, ...prev]);
        
        // Refresh today's list and stats because creating a task might prompt instance generation
        await fetchTodayTasks();
        await fetchDashboardStats();
        return newTask;
      }
    } catch (error) {
      toast.error(error.message || "Failed to create task.");
      console.error(error);
      throw error;
    }
  }, [fetchTodayTasks, fetchDashboardStats]);

  // Update a master task's details
  const updateMasterTask = useCallback(async (taskId, taskData) => {
    try {
      const response = await apiClient.put(`/tasks/${taskId}`, taskData);
      if (response.data.success) {
        toast.success("Task updated successfully!");
        const updated = response.data.task;
        
        setMasterTasks((prev) =>
          prev.map((t) => (t._id === taskId ? { ...t, ...updated } : t))
        );
        
        // Refresh today's tasks to display updated titles/descriptions
        await fetchTodayTasks();
        return updated;
      }
    } catch (error) {
      toast.error(error.message || "Failed to update task.");
      console.error(error);
      throw error;
    }
  }, [fetchTodayTasks]);

  // Archive a task
  const archiveMasterTask = useCallback(async (taskId) => {
    try {
      const response = await apiClient.patch(`/tasks/archive/${taskId}`);
      if (response.data.success) {
        toast.success("Task archived.");
        setMasterTasks((prev) =>
          prev.map((t) => (t._id === taskId ? { ...t, isArchived: true } : t))
        );
        // Refresh today's tasks as archived tasks don't generate instances
        await fetchTodayTasks();
        await fetchDashboardStats();
      }
    } catch (error) {
      toast.error("Failed to archive task.");
      console.error(error);
    }
  }, [fetchTodayTasks, fetchDashboardStats]);

  // Restore a task from archive
  const restoreMasterTask = useCallback(async (taskId) => {
    try {
      const response = await apiClient.patch(`/tasks/restore/${taskId}`);
      if (response.data.success) {
        toast.success("Task restored.");
        setMasterTasks((prev) =>
          prev.map((t) => (t._id === taskId ? { ...t, isArchived: false } : t))
        );
        // Refresh tasks
        await fetchTodayTasks();
        await fetchDashboardStats();
      }
    } catch (error) {
      toast.error("Failed to restore task.");
      console.error(error);
    }
  }, [fetchTodayTasks, fetchDashboardStats]);

  // Soft delete a master task
  const softDeleteMasterTask = useCallback(async (taskId) => {
    try {
      const response = await apiClient.patch(`/tasks/soft-delete/${taskId}`);
      if (response.data.success) {
        toast.success("Task deleted.");
        setMasterTasks((prev) => prev.filter((t) => t._id !== taskId));
        
        // Soft delete stops it generating, and backend deletes instances or we just reload
        await fetchTodayTasks();
        await fetchDashboardStats();
      }
    } catch (error) {
      toast.error("Failed to delete task.");
      console.error(error);
    }
  }, [fetchTodayTasks, fetchDashboardStats]);

  // Permanently delete a master task
  const permanentDeleteMasterTask = useCallback(async (taskId) => {
    try {
      const response = await apiClient.delete(`/tasks/permanent/${taskId}`);
      if (response.data.success) {
        toast.success("Task permanently deleted.");
        setMasterTasks((prev) => prev.filter((t) => t._id !== taskId));
        
        // Refresh today's list and stats
        await fetchTodayTasks();
        await fetchDashboardStats();
      }
    } catch (error) {
      toast.error("Failed to permanently delete task.");
      console.error(error);
    }
  }, [fetchTodayTasks, fetchDashboardStats]);

  return (
    <TaskContext.Provider
      value={{
        todayTasks,
        masterTasks,
        dashboardStats,
        loadingToday,
        loadingMaster,
        loadingStats,
        fetchTodayTasks,
        fetchMasterTasks,
        fetchDashboardStats,
        completeTaskInstance,
        createMasterTask,
        updateMasterTask,
        archiveMasterTask,
        restoreMasterTask,
        softDeleteMasterTask,
        permanentDeleteMasterTask,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};


