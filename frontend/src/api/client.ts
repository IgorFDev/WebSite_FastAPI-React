import axios from "axios";
import { getAccessToken } from "./auth";
import { API_V1_BASE_URL } from "./config";

const api = axios.create({
  baseURL: API_V1_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }

  return config;
});

export default api;
