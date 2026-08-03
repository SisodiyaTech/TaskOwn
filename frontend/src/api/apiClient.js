import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor: Attach token if available
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("taskown_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Handle errors globally
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const status = error.response ? error.response.status : null;
    
    if (status === 401) {
      // Clear storage on unauthorized token
      localStorage.removeItem("taskown_token");
      localStorage.removeItem("taskown_user");
      
      // Dispatch an auth_expired event so state contexts can listen and log out cleanly
      window.dispatchEvent(new Event("auth_expired"));
      
      // Avoid redirecting if already on login/register pages
      const path = window.location.pathname;
      if (path !== "/login" && path !== "/register") {
        window.location.href = "/login?expired=true";
      }
    }
    
    // Structure error messages beautifully for UI display
    const customError = {
      message: error.response?.data?.message || "An unexpected error occurred. Please try again.",
      status: status,
      originalError: error
    };
    
    return Promise.reject(customError);
  }
);

export default apiClient;
