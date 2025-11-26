// utils/api.js
import axios from "axios";

const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    try {
      if (typeof window !== "undefined") {
        const persistRoot = localStorage.getItem("persist:root");
        if (persistRoot) {
          const parsed = JSON.parse(persistRoot);
          if (parsed && parsed.auth) {
            const auth = JSON.parse(parsed.auth);
            if (auth && auth.token) {
              config.headers.Authorization = `Bearer ${auth.token}`;
            }
          }
        } else {
          const token = localStorage.getItem("token") || null;
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        }
      }
    } catch (e) {
      // ignore
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
