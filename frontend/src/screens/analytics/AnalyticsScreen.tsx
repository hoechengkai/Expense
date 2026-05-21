import { View, Text, StyleSheet, TouchableOpacity, Modal } from "react-native";
import AppHeader from "../../components/common/AppHeader";
import AppLayout from "../../components/common/AppLayout";
import { ScrollView } from "react-native-gesture-handler";
import { useCallback, useState } from "react";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { sharedStyles, dateSelectStyle } from "../../constants/sharedStyles";
import { colors, typography } from "../../constants";
import { SummaryCard } from "../../components/home/SummaryCard";
import { useDateFilter } from "../../hooks/useDateFilter";
import { analyticApi } from "../../api/analyticApi";
import RangeSelectorModal from "../../components/analytics/RangeSelectorModal";

export default function AnalyticsScreen() {
  const [summary, setSummary] = useState<any>(null);

  const filter = useDateFilter();
 
  useFocusEffect(
    useCallback(() => {
      const fetch = async () => {
        const res = await analyticApi.getSummary({
          range: filter.range,
          month: filter.month,
          year: filter.year,
        });
        setSummary(res);

      };

      fetch();
    }, [filter.range, filter.month, filter.year])
  );

  const net = summary?.net ?? 0
  const topCategory = "dog"
  const avgDaily = 4

  return (
    <AppLayout>
      <AppHeader title="Analytics" />
      
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {/* Summary */}
        <View style={styles.netCard}>
          {/* HEADER */}
          <View style={styles.netHeaderRow}>
            <Text style={styles.netLabel}>Net Balance</Text>
            <TouchableOpacity
              style={styles.periodSelector}
              onPress={filter.openDropdown}
            >
              <Text style={styles.periodText}>
                {filter.selectedLabel} ▼
              </Text>
            </TouchableOpacity>
          </View>

          {/* MAIN VALUE */}
          <Text style={[styles.netValue, net < 0 && styles.negative]}>
            {net >= 0 ? `$${net}` : `-$${Math.abs(net)}`}
          </Text>
          
          {/* DIVIDER */}
          <View style={styles.bigDivider} />

          {/* INCOME / EXPENSE */}
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Expense</Text>
              <Text style={[styles.summaryAmount, styles.negative]}>
                ${summary?.outflow ?? 0}
              </Text>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Income</Text>
              <Text style={[styles.summaryAmount, styles.positive]}>
                ${summary?.inflow ?? 0}
              </Text>
            </View>
          </View>
        </View>

        
        {/* BAR CHART */}
        <View style={styles.chartCard}>
          <Text style={sharedStyles.sectionTitle}>Expense Breakdown</Text>
          <View style={styles.graphPlaceholder}>
            <Text>Bar Chart Here</Text>
          </View>
        </View>

        <View style={styles.insightRow}>
          <SummaryCard title="Top Category" value={topCategory} />
          <SummaryCard title="Avg Spending" value={`$${avgDaily}`} />
        </View>

        <View style={styles.insightRow}>
          <SummaryCard title="Transactions" value="332" />
          <SummaryCard title="Biggest Spend" value="$120" />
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

const styles = StyleSheet.create({
    container: {
      padding: 20,
      paddingBottom: 40,
    },
    summaryRow: {
      flexDirection: "row",
      gap: 20,
    },
    netCard: {
      backgroundColor: colors.white,
      padding: 20,
      borderRadius: 18,
      marginBottom: 16,

      borderWidth: 1,
      borderColor: colors.border,

      shadowColor: "#000",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.3,
      shadowRadius: 12,
      elevation: 4,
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
      fontWeight: typography.semibold
    },
    netValue: {
      fontSize: typography.xxxxl,
      fontWeight: typography.bold,
      marginTop: 6,
      color: colors.textPrimary
    },
    netSub: {
      color: "#888",
      marginTop: 4,
    },
    positive: {
      color: colors.success,
    },
    negative: {
      color: colors.error,
    },
    statsRow: {
      flexDirection: "row",
      gap: 10,
      marginBottom: 10,
    },
    insightRow: {
      flexDirection: "row",
      gap: 10,
      marginBottom: 10,
    },
    monthLabel: {
      color: colors.textPrimary,
      fontSize: typography.lg,
      fontWeight: typography.bold,
      marginBottom: 10,
      alignSelf: "flex-end",
      paddingRight: 5,
    },
    chartCard: {
      backgroundColor: colors.white,
      padding: 16,
      borderRadius: 16,
      marginBottom: 20,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 2,
    },
    graphPlaceholder: {
      height: 180,
      backgroundColor: colors.backgroundSecondary,
    },
    netRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: 20,
    },

    summaryItem: {
      flex: 1,
      alignItems: "center",
    },

    summaryLabel: {
      fontSize: typography.sm,
      fontWeight: typography.semibold,
      color: colors.textPrimary,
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
});