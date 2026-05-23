import { TransactionType } from "../types/transaction";

  export const formatAmount = (amount: number, type: TransactionType) => {
    const value = amount.toFixed(2);

    if (type === "EXPENSE") {
      return `-$${value}`;
    }

    return `$${value}`;
  };

  export const formatCurrency = (amount: number) => {
    const value = amount.toFixed(2);
    return `$${value}`;
  };