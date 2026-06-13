import { useRef, useState } from "react";
import MONTHS from "../types/months";

export type Range = "MONTH" | "YEAR" | "ALL_TIME";

export type FilterOption =
  | { id: "THIS_MONTH"; label: "This Month" }
  | { id: "SELECT_MONTH"; label: "Select by Month" }
  | { id: "SELECT_YEAR"; label: "Select by Year" }
  | { id: "ALL_TIME"; label: "All Time" };

export const FILTER_OPTIONS: FilterOption[] = [
  { id: "THIS_MONTH", label: "This Month" },
  { id: "SELECT_MONTH", label: "Select by Month" },
  { id: "SELECT_YEAR", label: "Select by Year" },
  { id: "ALL_TIME", label: "All Time" },
];

type Snapshot = {
  activeFilter: FilterOption["id"];
  range: Range;
  month: number | null;
  year: number | null;
};

export function useDateFilter() {
  const [range, setRange] = useState<Range>("MONTH");
  const [month, setMonth] = useState<number | null>(null);
  const [year, setYear] = useState<number | null>(null);

  const [activeFilter, setActiveFilter] =
    useState<FilterOption["id"]>("THIS_MONTH");

  const [modalType, setModalType] =
    useState<"MONTH" | "YEAR" | null>(null);

  const [dropdownOpen, setDropdownOpen] = useState(false);

  const snapshot = useRef<Snapshot | null>(null);

  function openDropdown() {
    snapshot.current = { activeFilter, range, month, year };
    setDropdownOpen(true);
  }

  function dismissDropdown() {
    if (snapshot.current) {
      setActiveFilter(snapshot.current.activeFilter);
      setRange(snapshot.current.range);
      setMonth(snapshot.current.month);
      setYear(snapshot.current.year);
      snapshot.current = null;
    }

    setDropdownOpen(false);
  }

  function handleOptionPress(option: FilterOption) {
    snapshot.current = null;

    setDropdownOpen(false);
    setActiveFilter(option.id);

    if (option.id === "THIS_MONTH") {
      setRange("MONTH");
      setMonth(null);
      setYear(null);
    } else if (option.id === "ALL_TIME") {
      setRange("ALL_TIME");
      setMonth(null);
      setYear(null);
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
      snapshot.current = null;
    }

    setModalType(null);
  }

  function selectRange(
    m: number | null,
    y: number | null,
    type: "DATE" | "MONTH" | "YEAR" | "ALL_TIME",
  ) {
    snapshot.current = null;

    if (type === "MONTH") {
      setActiveFilter("SELECT_MONTH");
      setRange("MONTH");
      setMonth(m);
      setYear(y);
    } else if (type === "YEAR") {
      setActiveFilter("SELECT_YEAR");
      setRange("YEAR");
      setYear(y);
      setMonth(null);
    } else {
      setActiveFilter("ALL_TIME");
      setRange("ALL_TIME");
      setMonth(null);
      setYear(null);
    }

    setModalType(null);
  }

  const selectedLabel = (() => {
    if (activeFilter === "THIS_MONTH") return "This Month";
    if (activeFilter === "ALL_TIME") return "All Time";

    if (activeFilter === "SELECT_YEAR") {
      return year ? `${year}` : "Select Year";
    }

    if (activeFilter === "SELECT_MONTH") {
      return month && year
        ? `${MONTHS[month - 1]} ${year}`
        : "Select Month";
    }

    return "Select";
  })();

  return {
    range,
    month,
    year,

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