import { Transaction, TransactionPage } from "../types/transaction";
import client from "./client";

export const transactionsApi = {
  // GET /transactions?page=0&size=20
  getAll: async (page = 0, size = 20, startDate?: string, endDate?: string) => {
    const { data } = await client.get<TransactionPage>("/transactions", {
      params: {
        page,
        size,
        startDate,
        endDate,
      },
    });

    return data;
  },

  // POST /transactions
  create: async (payload: {
    title: string;
    amount: number;
    description: string;
    date: Date;
    category: string;
    type: string;
  }) => {
    const { data } = await client.post<Transaction>("/transactions", payload);
    return data;
  },

  // DELETE /transactions/{id}
  remove: async (id: string) => {
    await client.delete(`/transactions/${id}`);
  },

  getById: async (id: string) => {
    const { data } = await client.get<Transaction>(`/transactions/${id}`);
    return data;
  },

  // PUT /transactions/{id}
  update: async (
    id: string,
    payload: {
      title: string;
      amount: number;
      description: string;
      date: Date;
      category: string;
      type: string;
    }
  ) => {
    const { data } = await client.put<Transaction>(
      `/transactions/${id}`,
      payload
    );
    return data;
  },
};