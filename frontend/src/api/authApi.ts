import api from "../lib/axios";
import { saveSession } from "../lib/session";

type AuthPayload = {
  username: string;
  password: string;
};

export const signupUser = async (data: AuthPayload) => {
  const res = await api.post("/v1/signup", data);

  return res.data;
};

export const signinUser = async (data: AuthPayload) => {
  const res = await api.post("/v1/signin", data);

  saveSession(res.data.token, data.username);

  return res.data;
  // Importand bcz: React Query internally uses returned data.
};
