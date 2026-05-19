export type Transaction = {
  id: string;
  amount: number;
  title: string;
  description: string;
  date: string;
  category: string;
  type: TransactionType;
  createdAt: string;
};

export type TransactionPage = {
  data: Transaction[];
  page: number;
  size: number;
  totalPages: number;
  totalElements: number;
};

export type TransactionType = "EXPENSE" | "INCOME";