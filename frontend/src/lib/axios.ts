import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:5000/api",
});

let onUnauthorized: (() => void) | null = null;

/** Called when the server rejects a request that carried a token. */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

// Only requests that sent a token count: a wrong password at sign-in is also
// a 401, and that must stay a form error.
api.interceptors.response.use(undefined, (error) => {
  if (
    axios.isAxiosError(error) &&
    error.response?.status === 401 &&
    error.config?.headers?.Authorization
  ) {
    onUnauthorized?.();
  }
  return Promise.reject(error);
});

export default api;
