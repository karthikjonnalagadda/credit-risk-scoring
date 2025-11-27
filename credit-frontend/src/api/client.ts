import axios from "axios";

// For Vite:
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000/api";

const client = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { Accept: "application/json" },
});

// Optional: attach JWT token automatically
client.interceptors.request.use((config) => {
  const user = localStorage.getItem('cr_user');
  if (user) {
    const token = JSON.parse(user).token;
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default client;
