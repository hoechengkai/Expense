import { Transaction } from "./transaction";

export type TransactionPage = {
  content: Transaction[];
  totalPages: number;
  totalElements: number;
  number: number;
};