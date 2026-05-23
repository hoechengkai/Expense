import { Insight } from "../api/analyticApi";
import { formatCurrency } from "./formatCurrency";

export const formatInsightValue = (insight: Insight) => {
  const isEmpty = !insight.label && (!insight.amount || insight.amount === 0);

  switch (insight.type) {
    case "BIGGEST_SPEND":
    case "TOP_CATEGORY":
      if (!insight.label) return "N/A";
      return `${insight.label} ${formatCurrency(insight.amount ?? 0)}`;

    case "AVG_SPENDING":
      if (isEmpty) return "N/A";
      return formatCurrency(insight.amount ?? 0);

    case "TRANSACTIONS_COUNT":
      if (!insight.amount || insight.amount === 0) return "N/A";
      return String(insight.amount);

    default:
      return "";
  }
};