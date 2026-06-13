import { Range } from "../hooks/useTransactionFilter";

export function formatDateSG(date: Date) {
  return new Date(date).toLocaleDateString("en-SG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export function formatDateExpenseGraph(dateInput: string | Date) {
  const d = new Date(dateInput);

  return `${d.getDate()} ${d.toLocaleString("en-SG", {
    month: "short",
  })}`;
}

export function filterToDateRange(
  range: Range,
  date: string | null,
  month: number | null,
  year: number | null,
): { startDate?: string; endDate?: string } {
  if (range === "ALL_TIME") return {};

  if (range === "DATE" && date) {
    return { startDate: date, endDate: date };
  }

  if (range === "MONTH" && month && year) {
    const start = `${year}-${String(month).padStart(2, "0")}-01`;
    const lastDay = new Date(year, month, 0).getDate();
    const end = `${year}-${String(month).padStart(2, "0")}-${lastDay}`;
    return { startDate: start, endDate: end };
  }

  if (range === "YEAR" && year) {
    return { startDate: `${year}-01-01`, endDate: `${year}-12-31` };
  }

  return {};
}