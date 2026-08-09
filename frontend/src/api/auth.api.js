import api from "./axios";

export const register = async (username, email, password) => {
  const response = await api.post("/users/register", { username, email, password });
  return response.data;
};

export const login = async (email, password) => {
  const response = await api.post("/users/login", { email, password });
  return response.data;
};

export const logout = async () => {
  const response = await api.post("/users/logout");
  return response.data;
};

export const getProfile = async () => {
  const response = await api.get("/users/profile");
  return response.data;
};
