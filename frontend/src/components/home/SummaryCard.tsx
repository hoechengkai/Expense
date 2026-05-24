import { View, Text, StyleSheet } from "react-native";
import { typography } from "../../constants";
import { useTheme } from "../../context/ThemeContext";
import { ColorScheme } from "../../constants/theme";

type Props = {
  title: string;
  value: string | number;
};

export const SummaryCard = ({ title, value }: Props) => {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardValue}>
        {typeof value === "number" ? value.toFixed(2) : value}
      </Text>
    </View>
  );
};

const makeStyles = (colors: ColorScheme) => StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 16,
  },
  cardTitle: {
    fontSize: typography.sm,
    fontWeight: typography.semibold,
    color: colors.textSecondary,
  },
  cardValue: {
    fontSize: typography.sm,
    fontWeight: typography.semibold,
    marginTop: 6,
    color: colors.textPrimary,
  },
});