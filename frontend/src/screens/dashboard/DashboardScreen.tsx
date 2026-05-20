import { Modal, View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import AppLayout from "../../components/common/AppLayout";
import AppHeader from "../../components/common/AppHeader";
import { colors, typography } from "../../constants";
import { useCallback, useRef, useState } from "react";
import { ExpenseGraph } from "../../components/dashboard/ExpenseGraph";
import RangeSelectorModal from "../../components/dashboard/RangeSelectorModal";
import MONTHS from "../../types/months";
import { useFocusEffect } from "@react-navigation/native";
import { analyticApi } from "../../api/analyticApi";
import { transactionsApi } from "../../api/transactionsApi";
import { Transaction} from "../../types/transaction";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParams } from "../../navigation/types";
import { sharedStyles } from "../../constants/sharedStyles";

type Nav = NativeStackNavigationProp<RootStackParams, "Transactions">;

type Range = "MONTH" | "YEAR" | "ALL_TIME";
 
type FilterOption =
  | { id: "THIS_MONTH"; label: "This Month" }
  | { id: "SELECT_MONTH"; label: "Select by Month" }
  | { id: "SELECT_YEAR"; label: "Select by Year" }
  | { id: "ALL_TIME"; label: "All Time" };
 
const FILTER_OPTIONS: FilterOption[] = [
  { id: "THIS_MONTH",    label: "This Month" },
  { id: "SELECT_MONTH",  label: "Select by Month" },
  { id: "SELECT_YEAR",   label: "Select by Year" },
  { id: "ALL_TIME",      label: "All Time" },
];

export default function DashboardScreen() {

  const [range, setRange] = useState<Range>("MONTH");
  const [month, setMonth] = useState<number | null>(null);
  const [year, setYear] = useState<number | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterOption["id"]>("THIS_MONTH");
  const [modalType, setModalType]   = useState<"MONTH" | "YEAR" | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [summary, setSummary] = useState<any>(null);

  const navigation = useNavigation<Nav>();
 
  type Snapshot = { activeFilter: FilterOption["id"]; range: Range; month: number | null; year: number | null };
  const snapshot = useRef<Snapshot | null>(null);

  useFocusEffect(
    useCallback(() => {
      const fetch = async () => {
        const res = await analyticApi.getSummary({
          range,
          month,
          year,
        });
        console.log("Dashboard", res)
        setSummary(res);

        const trans = await transactionsApi.getAll(0, 5)
        setTransactions(trans.data);
      };

      fetch();
    }, [range, month, year])
  );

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
 
  const selectedLabel = (() => {
    if (activeFilter === "THIS_MONTH") return "This Month";
    if (activeFilter === "ALL_TIME")   return "All Time";
    if (activeFilter === "SELECT_YEAR")  return year  ? `${year}` : "Select Year";
    if (activeFilter === "SELECT_MONTH") return (month && year) ? `${MONTHS[month - 1]} ${year}` : "Select Month";
    return "Select";
  })();
 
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

  return (
    <AppLayout>
      <AppHeader title="Home" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {/* NET OVERVIEW */}
        <View style={styles.netCard}>
          {/* HEADER ROW */}
          <View style={styles.netHeaderRow}>
            <View>
              <Text style={styles.netLabel}>Net Amount</Text>
              <Text style={styles.netAmount}>${summary?.net ?? 0}</Text>
              <Text></Text>
            </View>

            {/* TIME FILTER DROPDOWN */}
            <TouchableOpacity
              style={styles.periodSelector}
              onPress={openDropdown}
            >
              <Text style={styles.periodText}>{selectedLabel} ▼</Text>
            </TouchableOpacity>
          </View>

          {/* LINE GRAPH */}
          <View>
            <ExpenseGraph
              data={summary?.data ?? []}
            />
          </View>
        </View>

        {/* INFLOW / OUTFLOW */}
        <View style={styles.row}>
          <View style={styles.card}>
            <Text style={styles.inflowLabel}>Inflow</Text>
            <Text style={styles.inflowAmount}>${summary?.inflow ?? 0}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.outflowLabel}>Outflow</Text>
            <Text style={styles.outflowAmount}>${summary?.outflow ?? 0}</Text>
          </View>
        </View>

        {/* BAR CHART */}
        <View style={styles.chartCard}>
          <Text style={styles.sectionTitle}>Spending Breakdown</Text>
          <View style={styles.graphPlaceholder}>
            <Text>Bar Chart Here</Text>
          </View>
        </View>

        {/* LATEST TRANSACTIONS */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Latest Transactions</Text>

            <TouchableOpacity onPress={() => navigation.navigate("Transactions")}>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>

          {!transactions || transactions.length === 0 ? (
            <Text style={styles.emptyText}>No transactions found</Text>
          ) : (
            transactions.map((item, index) => (
              <View key={item.id ?? index} style={styles.transactionItem}>
                
                {/* LEFT SIDE */}
                <View style={styles.leftBlock}>
                  <Text style={styles.txTitle}>{item.title}</Text>

                  <View style={sharedStyles.categoryPill}>
                    <Text style={sharedStyles.categoryPillText}>
                      {item.category}
                    </Text>
                  </View>
                </View>

                {/* RIGHT SIDE */}
                <Text
                  style={[
                    styles.txAmount,
                    item.type === "INCOME" ? styles.income : styles.expense,
                  ]}
                >
                  {item.type === "INCOME" ? "+" : "-"}${item.amount}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <Modal visible={dropdownOpen} transparent animationType="fade">
        <View style={styles.modalRoot}>
          <TouchableOpacity style={styles.backdrop} onPress={dismissDropdown} />
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <Text style={styles.sheetTitle}>View by</Text>
            {FILTER_OPTIONS.map((opt) => {
              const isActive = activeFilter === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  style={[styles.sheetItem, isActive && styles.sheetItemActive]}
                  onPress={() => handleOptionPress(opt)}
                >
                  <Text style={[styles.sheetText, isActive && styles.sheetTextActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </Modal>

      <RangeSelectorModal
        open={modalType !== null}
        mode={modalType}
        onClose={() => {
          if (snapshot.current) {
            setActiveFilter(snapshot.current.activeFilter);
            setRange(snapshot.current.range);
            setMonth(snapshot.current.month);
            setYear(snapshot.current.year);
            snapshot.current = null;
          }
          setModalType(null);
        }}
        onSelect={(m, y, type) => {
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
          } else if (type === "ALL_TIME") {
            setActiveFilter("ALL_TIME");
            setRange("ALL_TIME");
            setMonth(null);
            setYear(null);
          }
          setModalType(null);
        }}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,

    zIndex: 9999,
    elevation: 50,

    justifyContent: "flex-end",
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  viewAll: {
    color: colors.primary,
    fontWeight: typography.semibold,
    fontSize: typography.xs,
  },

  transactionItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },

  leftBlock: {
    flex: 1,
    gap: 4,
  },

  txTitle: {
    fontSize: typography.sm,
    fontWeight: typography.semibold,
    color: "#111",
  },

  txAmount: {
    fontWeight: typography.bold,
    fontSize: typography.sm,
  },

  income: {
    color: colors.success,
  },

  expense: {
    color: colors.error,
  },

  emptyText: {
    textAlign: "center",
    color: "#888",
    paddingVertical: 15,
    fontSize: 13,
  },

  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
  },

  sheet: {
    backgroundColor: colors.white,
    paddingTop: 10,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },

  handle: {
    width: 40,
    height: 5,
    backgroundColor: colors.border,
    borderRadius: 3,
    alignSelf: "center",
    marginBottom: 10,
  },

  sheetTitle: {
    fontSize: typography.md,
    fontWeight: typography.bold,
    marginBottom: 15,
    color: colors.textPrimary,
  },

  sheetItem: {
    paddingVertical: 14,
    borderRadius: 10,
  },

  sheetItemActive: {
    backgroundColor: colors.backgroundSecondary,
  },

  sheetText: {
    fontSize: typography.md,
    color: colors.textPrimary,
  },

  sheetTextActive: {
    fontWeight: typography.bold,
    color: colors.primary,
  },

  container: {
    padding: 20,
    paddingBottom: 40,
  },

  netCard: {
    backgroundColor: colors.white,
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
  },

  netHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },

  netLabel: {
    color: colors.textMuted,
  },

  netAmount: {
    fontSize: typography.xxxl,
    fontWeight: typography.bold,
    color: colors.textPrimary,
  },

  netTrend: {
    color: colors.success,
  },

  periodSelector: {
    backgroundColor: colors.backgroundSecondary,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
  },

  periodText: {
    fontSize: typography.xs,
    color: colors.textPrimary,
    fontWeight: typography.semibold,
  },

  graphPlaceholder: {
    height: 180,
    backgroundColor: colors.backgroundSecondary,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  card: {
    flex: 1,
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 14,
    marginHorizontal: 5,
  },

  inflowLabel: { color: colors.success },
  inflowAmount: { fontWeight: typography.bold },

  outflowLabel: { color: colors.error },
  outflowAmount: { fontWeight: typography.bold },

  chartCard: {
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 16,
    marginBottom: 20,
  },

  section: {
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 16,
  },

  sectionTitle: {
    fontWeight: typography.bold,
    marginBottom: 10,
    color: colors.textPrimary,
  },
});