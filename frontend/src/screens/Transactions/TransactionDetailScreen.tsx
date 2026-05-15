import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import AppLayout from "../../components/common/AppLayout";

import { colors } from "../../constants";
import { useNavigation } from "@react-navigation/native";
import ScreenHeader from "../../components/common/ScreenHeader";

export default function TransactionDetailScreen() {
  const navigation = useNavigation();
  return (
    <AppLayout>
      <ScreenHeader title="Transaction Details" />

      <View style={styles.container}>
        {/* MAIN CARD */}
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.categoryDot} />
            <Text style={styles.category}>Food</Text>
          </View>

          <Text style={styles.amount}>-$12.50</Text>

          <Text style={styles.date}>14 May 2026</Text>
        </View>

        {/* DETAILS */}
        <View style={styles.section}>
          <Text style={styles.label}>Payment Method</Text>
          <Text style={styles.value}>Credit Card</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Notes</Text>
          <Text style={styles.value}>Lunch at hawker centre</Text>
        </View>

        {/* ACTIONS */}
        <TouchableOpacity style={styles.editButton}>
          <Text style={styles.editText}>Edit Transaction</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteButton}>
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundSecondary,
    padding: 20,
  },

  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  categoryDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.food,
    marginRight: 8,
  },

  category: {
    fontSize: 14,
    color: colors.textSecondary,
  },

  amount: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: 6,
  },

  date: {
    fontSize: 13,
    color: colors.textMuted,
  },

  section: {
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
  },

  label: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 4,
  },

  value: {
    fontSize: 14,
    color: colors.textPrimary,
  },

  editButton: {
    backgroundColor: colors.primary,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },

  editText: {
    color: colors.white,
    fontWeight: "600",
  },

  deleteButton: {
    backgroundColor: colors.error,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },

  deleteText: {
    color: colors.white,
    fontWeight: "600",
  },
});