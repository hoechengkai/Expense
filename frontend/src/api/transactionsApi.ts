import client from "./client";

export type Transaction = {
  id: string;
  amount: number;
  description: string;
  date: string;
  category?: string;
};

export type TransactionPage = {
  content: Transaction[];
  totalPages: number;
  totalElements: number;
  number: number;
};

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
    amount: number;
    description: string;
    date: string;
    category?: string;
    type: "EXPENSE" | "INCOME";
  }) => {
    const { data } = await client.post<Transaction>("/transactions", payload);
    return data;
  },

  // DELETE /transactions/{id}
  remove: async (id: string) => {
    await client.delete(`/transactions/${id}`);
  },

  // PUT /transactions/{id}
  update: async (
    id: string,
    payload: {
      amount?: number;
      description?: string;
      date?: string;
      category?: string;
    }
  ) => {
    const { data } = await client.put<Transaction>(
      `/transactions/${id}`,
      payload
    );
    return data;
  },
};