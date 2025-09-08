import axios from "axios";

const BACKEND_URL = (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.REACT_APP_BACKEND_URL)
  || (typeof process !== "undefined" && process.env && process.env.REACT_APP_BACKEND_URL)
  || "";

export const API_BASE = `${BACKEND_URL}/api`;

const api = axios.create({
  baseURL: API_BASE,
  timeout: 20000,
});

export default api;