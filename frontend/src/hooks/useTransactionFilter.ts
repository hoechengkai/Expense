import { useRef, useState } from "react";
import MONTHS from "../types/months";

export type Range = "DATE" | "MONTH" | "YEAR" | "ALL_TIME";

export type FilterOption =
  | { id: "SELECT_DATE"; label: "Select Date" }
  | { id: "SELECT_MONTH"; label: "Select by Month" }
  | { id: "SELECT_YEAR"; label: "Select by Year" }
  | { id: "ALL_TIME"; label: "All Time" };

export const FILTER_OPTIONS: FilterOption[] = [
  { id: "ALL_TIME", label: "All Time" },
  { id: "SELECT_DATE", label: "Select Date" },
  { id: "SELECT_MONTH", label: "Select by Month" },
  { id: "SELECT_YEAR", label: "Select by Year" },
];

type Snapshot = {
  activeFilter: FilterOption["id"];
  range: Range;
  month: number | null;
  year: number | null;
  date: string | null;
};

export function useTransactionFilter() {
  const [range, setRange] = useState<Range>("ALL_TIME");
  const [month, setMonth] = useState<number | null>(null);
  const [year, setYear] = useState<number | null>(null);
  const [date, setDate] = useState<string | null>(null); // "YYYY-MM-DD"

  const [activeFilter, setActiveFilter] =
    useState<FilterOption["id"]>("ALL_TIME");

  const [modalType, setModalType] =
    useState<"DATE" | "MONTH" | "YEAR" | null>(null);

  const [dropdownOpen, setDropdownOpen] = useState(false);

  const snapshot = useRef<Snapshot | null>(null);

  function openDropdown() {
    snapshot.current = { activeFilter, range, month, year, date };
    setDropdownOpen(true);
  }

  function dismissDropdown() {
    if (snapshot.current) {
      setActiveFilter(snapshot.current.activeFilter);
      setRange(snapshot.current.range);
      setMonth(snapshot.current.month);
      setYear(snapshot.current.year);
      setDate(snapshot.current.date);
      snapshot.current = null;
    }
    setDropdownOpen(false);
  }

  function handleOptionPress(option: FilterOption) {
    snapshot.current = null;
    setDropdownOpen(false);
    setActiveFilter(option.id);

    if (option.id === "ALL_TIME") {
      setRange("ALL_TIME");
      setMonth(null);
      setYear(null);
      setDate(null);
    } else if (option.id === "SELECT_DATE") {
      setModalType("DATE");
    } else if (option.id === "SELECT_MONTH") {
      setModalType("MONTH");
    } else if (option.id === "SELECT_YEAR") {
      setModalType("YEAR");
    }
  }

  function closeModal() {
    if (snapshot.current) {
      setActiveFilter(snapshot.current.activeFilter);
      setRange(snapshot.current.range);
      setMonth(snapshot.current.month);
      setYear(snapshot.current.year);
      setDate(snapshot.current.date);
      snapshot.current = null;
    }
    setModalType(null);
  }

  function selectRange(
    m: number | null,
    y: number | null,
    type: "DATE" | "MONTH" | "YEAR" | "ALL_TIME",
    d?: string | null,
  ) {
    snapshot.current = null;

    if (type === "DATE") {
      setActiveFilter("SELECT_DATE");
      setRange("DATE");
      setDate(d ?? null);
      setMonth(null);
      setYear(null);
    } else if (type === "MONTH") {
      setActiveFilter("SELECT_MONTH");
      setRange("MONTH");
      setMonth(m);
      setYear(y);
      setDate(null);
    } else if (type === "YEAR") {
      setActiveFilter("SELECT_YEAR");
      setRange("YEAR");
      setYear(y);
      setMonth(null);
      setDate(null);
    } else {
      setActiveFilter("ALL_TIME");
      setRange("ALL_TIME");
      setMonth(null);
      setYear(null);
      setDate(null);
    }

    setModalType(null);
  }

  const selectedLabel = (() => {
    if (activeFilter === "ALL_TIME") return "All Time";
    if (activeFilter === "SELECT_DATE") {
      if (!date) return "Select Date";
      const [y, m, d] = date.split("-").map(Number);
      return `${d} ${MONTHS[m - 1]} ${y}`;
    }
    if (activeFilter === "SELECT_YEAR") return year ? `${year}` : "Select Year";
    if (activeFilter === "SELECT_MONTH") {
      return month && year ? `${MONTHS[month - 1]} ${year}` : "Select Month";
    }
    return "Select";
  })();

  return {
    range,
    month,
    year,
    date,

    activeFilter,
    modalType,
    dropdownOpen,

    selectedLabel,

    openDropdown,
    dismissDropdown,
    handleOptionPress,

    closeModal,
    selectRange,

    FILTER_OPTIONS,
  };
}