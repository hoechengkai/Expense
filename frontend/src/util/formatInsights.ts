import { Insight } from "../api/analyticApi";
import { formatCurrency } from "./formatCurrency";

export const formatInsightValue = (insight: Insight) => {
  console.log("INSIGHT:", insight);
  switch (insight.type) {
    case "BIGGEST_SPEND":
      return `${insight.label ?? "Unknown"} ${formatCurrency(insight.amount ?? 0)}`;

    case "TOP_CATEGORY":
      return `${insight.label ?? "Unknown"} ${formatCurrency(insight.amount ?? 0)}`;

    case "AVG_SPENDING":
      return formatCurrency(insight.amount ?? 0);

    case "TRANSACTIONS_COUNT":
      return String(insight.amount ?? 0);

    default:
      return "";
  }
};