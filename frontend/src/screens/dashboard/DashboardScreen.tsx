import { Modal, View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppLayout from "../../components/common/AppLayout";
import AppHeader from "../../components/common/AppHeader";
import { colors } from "../../constants";
import { useState } from "react";

export default function DashboardScreen() {

  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("This Month");
  const insets = useSafeAreaInsets();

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
              <Text style={styles.netLabel}>Net This Month</Text>
              <Text style={styles.netAmount}>$1,250.00</Text>
              <Text style={styles.netTrend}>↑ +12% vs last month</Text>
            </View>

            {/* TIME FILTER DROPDOWN */}
            <TouchableOpacity
              style={styles.periodSelector}
              onPress={() => setOpen(true)}
            >
              <Text style={styles.periodText}>
                {selected} ▼
              </Text>
            </TouchableOpacity>
          </View>

          {/* LINE GRAPH */}
          <View style={styles.graphPlaceholder}>
            <Text>Line Graph Here</Text>
          </View>
        </View>

        {/* INFLOW / OUTFLOW */}
        <View style={styles.row}>
          <View style={styles.card}>
            <Text style={styles.inflowLabel}>Inflow</Text>
            <Text style={styles.inflowAmount}>$3,200</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.outflowLabel}>Outflow</Text>
            <Text style={styles.outflowAmount}>$1,950</Text>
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
          <Text style={styles.sectionTitle}>Latest Transactions</Text>
          <Text>Transaction list goes here...</Text>
        </View>
      </ScrollView>

      <Modal
        visible={open}
        transparent
        animationType="fade"
      >
        <View style={styles.modalRoot}>
          {/* BACKDROP */}
          <TouchableOpacity
            style={styles.backdrop}
            activeOpacity={1}
            onPress={() => setOpen(false)}
          />

          {/* SHEET */}
          <View style={styles.sheet}>
            <View style={styles.handle} />

            <Text style={styles.sheetTitle}>Select Time Range</Text>

            {[
              "This Month",
              "Select Month",
              "Select Year",
              "Custom Range",
            ].map((item) => (
              <TouchableOpacity
                key={item}
                style={styles.sheetItem}
                onPress={() => {
                  setSelected(item);
                  setOpen(false);
                }}
              >
                <Text style={styles.sheetText}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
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
    fontSize: 16,
    fontWeight: "700",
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
    fontSize: 15,
    color: colors.textPrimary,
  },

  sheetTextActive: {
    fontWeight: "700",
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
    fontSize: 28,
    fontWeight: "700",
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
    fontSize: 12,
    color: colors.textPrimary,
    fontWeight: "600",
  },

  graphPlaceholder: {
    height: 120,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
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
  inflowAmount: { fontWeight: "700" },

  outflowLabel: { color: colors.error },
  outflowAmount: { fontWeight: "700" },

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
    fontWeight: "700",
    marginBottom: 10,
    color: colors.textPrimary,
  },
});