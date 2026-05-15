import { LoginResponse, RegisterResponse } from "../types/response";
import client from "./client";
import { AxiosResponse } from "axios";

export const authApi = {

  // POST /auth/login
  login: async (
    name: string,
    password: string
  ): Promise<LoginResponse> => {
    const response: AxiosResponse<LoginResponse> =
      await client.post("/auth/login", { name, password });
    return response.data;
  },

  // POST /auth/register
  register: async (
    name: string,
    email: string,
    password: string
  ): Promise<RegisterResponse> => {
    const response: AxiosResponse<RegisterResponse> =
     await client.post("/auth/register", {
      name,
      email,
      password,
    });
    return response.data;
  },

  // POST /auth/logout
  logout: async (): Promise<void> => {
    await client.post("/auth/logout");
  },

};