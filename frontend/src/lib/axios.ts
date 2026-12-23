import axios from "axios";
import type { BrowserClerk } from "@clerk/react";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:5000/api",
});

// Asked for per request, because a Clerk session token lives about a minute
// (getToken hands back a fresh one when the cached one is nearly spent). Read
// from Clerk's global instead of a hook so the first request after sign-in
// already carries it. Signed out, or Clerk not loaded yet: no header, which is
// what the public pages want.
api.interceptors.request.use(async (config) => {
  const clerk = (window as { Clerk?: BrowserClerk }).Clerk;
  const token = await clerk?.session?.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let onUnauthorized: (() => void) | null = null;

/** Called when the server rejects a request that carried a token. */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

// Only requests that sent a token count: a 401 on one that carried none says
// nothing about an expired session.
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
