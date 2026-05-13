import client from "./client";
import { User } from "../types/user";
import { AxiosResponse } from "axios";

type LoginResponse = {
  user: User;
};

type RegisterResponse = {
  user: User;
};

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