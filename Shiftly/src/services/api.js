import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (username, password) =>
    api.post("/auth/register", { username, password }),
  login: (username, password) =>
    api.post("/auth/login", { username, password }),
};

export const employeeAPI = {
  getEmployees: () => api.get("/employees"),
};

export const shiftAPI = {
  createShift: (shiftData) => api.post("/shifts", shiftData),
  getShifts: (params) => api.get("/shifts", { params }),
  deleteShift: (id) => api.delete(`/shifts/${id}`),
};

export default api;
