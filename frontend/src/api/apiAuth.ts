import client from "./client";
import { User } from "../types/user";

type LoginResponse = {
  user: User;
  token: string;
};

type RegisterResponse = {
  user: User;
  token: string;
};

export const authApi = {

  // POST /auth/login
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await client.post("/auth/login", { email, password });
    return response.data;
  },

  // POST /auth/register
  register: async (
    name: string,
    email: string,
    password: string
  ): Promise<RegisterResponse> => {
    const response = await client.post("/auth/register", {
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