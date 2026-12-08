import { Modal, View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import AppLayout from "../../components/common/AppLayout";
import AppHeader from "../../components/common/AppHeader";
import { typography } from "../../constants";
import { useCallback, useState } from "react";
import { ExpenseGraph } from "../../components/analytics/ExpenseGraph";
import RangeSelectorModal from "../../components/analytics/RangeSelectorModal";
import { useFocusEffect } from "@react-navigation/native";
import { analyticApi } from "../../api/analyticApi";;
import { makeDateSelectStyles, makeSharedStyles } from "../../constants/sharedStyles";
import { transactionsApi } from "../../api/transactionsApi";
import { Transaction } from "../../types/transaction";
import { useDateFilter } from "../../hooks/useDateFilter";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParams } from "../../navigation/types";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { ColorScheme } from "../../constants/theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatAmount, formatCurrency } from "../../util/formatCurrency";
import { getCategoryData } from "../../util/categoryUtils";
import { categoriesApi } from "../../api/categoriesApi";
import { Category } from "../../types/category";

type Nav = NativeStackNavigationProp<RootStackParams>;

export default function HomeScreen() {
  const [summary, setSummary] = useState<any>(null);
  const [selectedType, setSelectedType] = useState("EXPENSE");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const filter = useDateFilter();
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const sharedStyles = makeSharedStyles(colors);
  const insets = useSafeAreaInsets();
  const dateSelectStyle = makeDateSelectStyles(colors, insets);

  useFocusEffect(
    useCallback(() => {
      const fetch = async () => {
        const [res, transRes, categoriesRes] = await Promise.all([
          analyticApi.getSummary({ range: filter.range, month: filter.month, year: filter.year }),
          transactionsApi.getAll(0, 20),
          categoriesApi.getAll(),
        ]);
        setSummary(res);
        setTransactions(transRes.data);
        setCategories(categoriesRes);
      };

      fetch();
    }, [filter.range, filter.month, filter.year])
  );

  const visibleTransactions = transactions
    .filter(t => {
      const cat = categories.find(c => c.name === t.category);
      return !cat || !cat.hidden;
    })
    .slice(0, 3);

  const label = selectedType === "EXPENSE"
      ? "Net Expense"
      : "Net Income";

  const amount = selectedType === "EXPENSE"
      ? summary?.outflow ?? 0
      : summary?.inflow ?? 0;
 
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
              <Text style={styles.netLabel}>{label}</Text>
              <Text style={styles.netAmount}>{formatCurrency(amount)}</Text>
            </View>

            {/* TIME FILTER DROPDOWN */}
            <TouchableOpacity
              style={dateSelectStyle.periodSelector}
              onPress={filter.openDropdown}
            >
              <Text style={dateSelectStyle.periodText}>{filter.selectedLabel} ▼</Text>
            </TouchableOpacity>
          </View>

          {/* LINE GRAPH */}
          <View>
            <ExpenseGraph
              data={summary?.data ?? []}
              selectedType={selectedType}
              range={filter.range}
            />
          </View>
        </View>

        {/* INFLOW / OUTFLOW */}
        <View style={styles.row}>
          <TouchableOpacity
            style={[
              styles.card,
              selectedType === "EXPENSE" && styles.selectedCard,
            ]}
            onPress={() => setSelectedType("EXPENSE")}
            activeOpacity={0.8}
          >
            <Text style={styles.outflowLabel}>Expense</Text>
            <Text style={styles.outflowAmount}>
              {formatCurrency(summary?.outflow ?? 0)}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.card,
              selectedType === "INCOME" && styles.selectedCard,
            ]}
            onPress={() => setSelectedType("INCOME")}
            activeOpacity={0.8}
          >
            <Text style={styles.inflowLabel}>Income</Text>
            <Text style={styles.inflowAmount}>
              {formatCurrency(summary?.inflow ?? 0)}
            </Text>
          </TouchableOpacity>
        </View>

        {/* LATEST TRANSACTIONS */}
        <View>
          <View style={sharedStyles.sectionHeader}>
            <Text style={sharedStyles.sectionTitle}>Recent Transactions</Text>
            
            <TouchableOpacity
              style={styles.viewAllPill}
              onPress={() => navigation.navigate("Transactions")}>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>

          {!visibleTransactions || visibleTransactions.length === 0 ? (
              <Text style={styles.emptyText}>No transactions found</Text>
            ) : (
              visibleTransactions.map((item, index) => {
                const cat = getCategoryData(item.category,
                    categories,
                    colors.textSecondary,
                    colors.backgroundSecondary);
                return (
                  <TouchableOpacity
                    key={item.id ?? index}
                    style={styles.recentCard}
                    activeOpacity={0.7}
                    onPress={() =>
                      navigation.navigate("Main", {
                        screen: "Transactions",
                        params: {
                          screen: "TransactionDetail",
                          params: { transactionId: item.id },
                        },
                      })
                    }
                  >
                    <View style={[styles.iconWrap, { backgroundColor: cat.background }]}>
                      <Ionicons name={cat.icon as any} size={18} color={cat.color} />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.txTitle}>{item.title}</Text>
                      <Text style={sharedStyles.categoryPillText}>{item.category}</Text>
                    </View>

                    <Text style={[styles.txAmount, {
                      color: item.type === "INCOME" ? colors.success : colors.error,
                    }]}>
                      {formatAmount(item.amount, item.type)}
                    </Text>
                  </TouchableOpacity>
                );
              })
          )}
        </View>
      </ScrollView>

      <Modal visible={filter.dropdownOpen} transparent animationType="fade">
        <View style={dateSelectStyle.modalRoot}>
          <TouchableOpacity style={dateSelectStyle.backdrop} onPress={filter.dismissDropdown} />
          <View style={dateSelectStyle.sheet}>
            <View style={dateSelectStyle.handle} />
            <Text style={dateSelectStyle.sheetTitle}>View by</Text>
            {filter.FILTER_OPTIONS.map((opt) => {
              const isActive = filter.activeFilter === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  style={[dateSelectStyle.sheetItem, isActive && dateSelectStyle.sheetItemActive]}
                  onPress={() => filter.handleOptionPress(opt)}
                >
                  <Text style={[dateSelectStyle.sheetText, isActive && dateSelectStyle.sheetTextActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </Modal>

      <RangeSelectorModal
        open={filter.modalType !== null}
        mode={filter.modalType}
        onClose={filter.closeModal}
        onSelect={filter.selectRange}
      />
    </AppLayout>
  );
}

const makeStyles = (colors: ColorScheme) => StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 40,
  },
  netCard: {
    backgroundColor: colors.surface,
    padding: 22,
    borderRadius: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  netHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  netLabel: {
    fontSize: typography.sm,
    fontWeight: typography.medium,
    color: colors.textSecondary,
  },
  netAmount: {
    fontSize: typography.xxxxl,
    fontWeight: typography.bold,
    color: colors.textPrimary,
  },
  netTrend: {
    color: colors.success,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 28,
  },
  selectedCard: {
    borderWidth: 2,
    borderColor: colors.primaryLight,
  },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 16,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  inflowLabel: {
    color: colors.textPrimary,
    fontWeight: typography.semibold
  },
  inflowAmount: {
    color: colors.success,
    fontWeight: typography.bold
  },
  outflowLabel: {
    color: colors.textPrimary,
    fontWeight: typography.semibold
  },
  outflowAmount: {
    color: colors.error,
    fontWeight: typography.bold
  },
  viewAllPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: "flex-start",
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
  },
  leftBlock: {
    flex: 1,
    gap: 4,
  },
  txTitle: {
    fontSize: typography.sm,
    fontWeight: typography.semibold,
    color: colors.textPrimary,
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
    color: colors.textMuted,
    paddingVertical: 15,
    fontSize: 13,
  },
  recentCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
});
