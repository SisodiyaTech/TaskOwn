import api from "./axios";

export const getMasterTasks = async () => {
  const response = await api.get("/tasks");
  return response.data;
};

export const createTask = async (taskData) => {
  const response = await api.post("/tasks", taskData);
  return response.data;
};

export const getTodayTasks = async () => {
  const response = await api.get("/tasks/today");
  return response.data;
};

export const updateTask = async (id, taskData) => {
  const response = await api.put(`/tasks/${id}`, taskData);
  return response.data;
};

export const deleteTask = async (id) => {
  const response = await api.delete(`/tasks/${id}`);
  return response.data;
};

export const completeTask = async (id) => {
  const response = await api.patch(`/tasks/complete/${id}`);
  return response.data;
};

export const archiveTask = async (id) => {
  const response = await api.patch(`/tasks/archive/${id}`);
  return response.data;
};

export const restoreTask = async (id) => {
  const response = await api.patch(`/tasks/restore/${id}`);
  return response.data;
};

export const softDeleteTask = async (id) => {
  const response = await api.patch(`/tasks/soft-delete/${id}`);
  return response.data;
};

export const permanentDeleteTask = async (id) => {
  const response = await api.delete(`/tasks/permanent/${id}`);
  return response.data;
};

export const getDashboard = async () => {
  const response = await api.get("/tasks/dashboard");
  return response.data;
};
