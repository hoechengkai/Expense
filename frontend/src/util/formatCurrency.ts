import { TransactionType } from "../types/transaction";

  export const formatAmount = (amount: number, type: TransactionType) => {
    const value = amount.toLocaleString('en-SG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return type === "EXPENSE" ? `-$${value}` : `$${value}`;
  };

  export const formatCurrency = (amount: number) => {
    const value = amount.toLocaleString('en-SG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `$${value}`;
  };