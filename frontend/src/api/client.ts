import axios from "axios";
import { useAuthStore } from "../store/authStore";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

const client = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// the token is just userId for now
client.interceptors.request.use((config) => {
  const { user } = useAuthStore.getState();
  if (user) {
    config.headers["X-User-Id"] = user.id;
  }
  return config;
});

// Handle global errors (e.g. token expired)
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

export default client;