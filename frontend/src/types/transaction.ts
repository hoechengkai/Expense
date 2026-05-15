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
  content: Transaction[];
  totalPages: number;
  totalElements: number;
  number: number;
};

export type TransactionType = "EXPENSE" | "INCOME";