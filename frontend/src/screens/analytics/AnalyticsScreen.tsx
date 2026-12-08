import { View, Text, StyleSheet, TouchableOpacity, Modal } from "react-native";
import AppHeader from "../../components/common/AppHeader";
import AppLayout from "../../components/common/AppLayout";
import { ScrollView } from "react-native-gesture-handler";
import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { makeDateSelectStyles, makeSharedStyles } from "../../constants/sharedStyles";
import { typography } from "../../constants";
import { SummaryCard } from "../../components/analytics/SummaryCard";
import { useDateFilter } from "../../hooks/useDateFilter";
import { analyticApi } from "../../api/analyticApi";
import { CategoryBreakdown, NetChartResponse } from "../../types/analytic";
import RangeSelectorModal from "../../components/analytics/RangeSelectorModal";
import { formatInsightValue } from "../../util/formatInsights";
import { useTheme } from "../../context/ThemeContext";
import { ColorScheme } from "../../constants/theme";
import { CategoryBarChart } from "../../components/analytics/CategoryBarChart";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatCurrency } from "../../util/formatCurrency";
import { categoriesApi } from "../../api/categoriesApi";
import { Category } from "../../types/category";

export default function AnalyticsScreen() {
  const [summary, setSummary] = useState<NetChartResponse | null>(null);
  const [breakdown, setBreakdown] = useState<CategoryBreakdown[]>([]);
  const [incomeBreakdown, setIncomeBreakdown] = useState<CategoryBreakdown[]>([]);

  const filter = useDateFilter();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const sharedStyles = makeSharedStyles(colors);
  const insets = useSafeAreaInsets();
  const dateSelectStyle = makeDateSelectStyles(colors, insets);
  const [categories, setCategories] = useState<Category[]>([]);

  useFocusEffect(
    useCallback(() => {
      const fetch = async () => {
        const [summaryRes, breakdownRes, incomeBreakdownRes, categoriesRes] = await Promise.all([
        analyticApi.getSummary({ range: filter.range, month: filter.month, year: filter.year }),
        analyticApi.getCategory({ range: filter.range, month: filter.month, year: filter.year, type: "EXPENSE" }),
        analyticApi.getCategory({ range: filter.range, month: filter.month, year: filter.year, type: "INCOME" }),
        categoriesApi.getAll(),
      ]);
        setSummary(summaryRes);
        setBreakdown(breakdownRes);
        setIncomeBreakdown(incomeBreakdownRes);
        setCategories(categoriesRes);
      };
      fetch();
    }, [filter.range, filter.month, filter.year])
  );

  const net = summary?.net ?? 0;

  const chunk = <T,>(arr: T[], size: number): T[][] => {
    const result: T[][] = [];
    for (let i = 0; i < arr.length; i += size) {
      result.push(arr.slice(i, i + size));
    }
    return result;
  };

  return (
    <AppLayout>
      <AppHeader title="Analytics" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {/* Summary */}
        <View style={styles.netCard}>
          <View style={styles.netHeaderRow}>
            <Text style={styles.netLabel}>Net Balance</Text>
            <TouchableOpacity
              style={styles.periodSelector}
              onPress={filter.openDropdown}
            >
              <Text style={styles.periodText}>{filter.selectedLabel} ▼</Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.netValue, net < 0 && styles.negative]}>
            {net >= 0 ? formatCurrency(net) : `-${formatCurrency(Math.abs(net))}`}
          </Text>

          <View style={styles.bigDivider} />

          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Expense</Text>
              <Text style={[styles.summaryAmount, styles.negative]}>
                {formatCurrency(summary?.outflow ?? 0)}
              </Text>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Income</Text>
              <Text style={[styles.summaryAmount, styles.positive]}>
                {formatCurrency(summary?.inflow ?? 0)}
              </Text>
            </View>
          </View>
        </View>

        <Text style={sharedStyles.sectionTitle}>Expense Breakdown</Text>

        <View style={styles.chartCard}>
          <CategoryBarChart data={breakdown} categories={categories} />
        </View>

        <Text style={sharedStyles.sectionTitle}>Income Breakdown</Text>

        <View style={styles.chartCard}>
          <CategoryBarChart data={incomeBreakdown} categories={categories} />
        </View>

        <Text style={sharedStyles.sectionTitle}>Spending Insights</Text>

        {chunk(summary?.insights ?? [], 2).map((row, rowIndex) => (
          <View key={rowIndex} style={styles.insightRow}>
            {row.map((insight) => (
              <SummaryCard
                key={insight.type}
                title={insight.title}
                value={formatInsightValue(insight)}
              />
            ))}
          </View>
        ))}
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
    marginBottom: 0,
  },
  netLabel: {
    color: colors.textSecondary,
    fontSize: typography.sm,
    fontWeight: typography.semibold,
  },
  netValue: {
    fontSize: typography.xxxxl,
    fontWeight: typography.bold,
    marginTop: 6,
    color: colors.textPrimary,
  },
  positive: {
    color: colors.success,
  },
  negative: {
    color: colors.error,
  },
  summaryRow: {
    flexDirection: "row",
    gap: 20,
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: typography.sm,
    fontWeight: typography.semibold,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: typography.md,
    fontWeight: typography.bold,
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border,
  },
  bigDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 18,
  },
  insightRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  chartCard: {
    backgroundColor: colors.surface,
    padding: 18,
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  graphPlaceholder: {
    height: 180,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  periodSelector: {
    backgroundColor: colors.backgroundSecondary,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  periodText: {
    fontSize: typography.xs,
    color: colors.textPrimary,
    fontWeight: typography.semibold,
  },
});
