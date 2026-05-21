import { View, Text, StyleSheet } from "react-native";
import { colors } from "../../constants/colors";
import { typography } from "../../constants";

type Props = {
  title: string;
  value: string | number;
};

export const SummaryCard = ({ title, value }: Props) => (
  <View style={styles.card}>
    <Text style={styles.cardTitle}>{title}</Text>
    <Text style={styles.cardValue}>{typeof value === "number" ? value.toFixed(2) : value}</Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,

    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 6,

    elevation: 5,
  },

  cardTitle: {
    fontSize: typography.sm,
    fontWeight: typography.semibold,
    color: colors.textSecondary,
  },

  cardValue: {
    fontSize: typography.md,
    fontWeight: typography.semibold,
    marginTop: 6,
  },
});