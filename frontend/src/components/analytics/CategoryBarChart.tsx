import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { ColorScheme } from "../../constants/theme";
import { CategoryBreakdown } from "../../api/analyticApi";
import { getCategoryIcon } from "../../constants/categoryIcons";

type Props = {
  data: CategoryBreakdown[];
};

export function CategoryBarChart({ data }: Props) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  if (!data.length) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No data for this period</Text>
      </View>
    );
  }

  const max = Math.max(...data.map((d) => d.value));

  return (
    <View style={styles.container}>
      {data.map((d) => {
        const pct = d.value / max;
        return (
          <View key={d.category} style={styles.row}>
            <Text style={styles.rowLabel}>{d.category}</Text>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${pct * 100}%`,
                    backgroundColor: getCategoryIcon(d.category).color ?? colors.primary,
                  },
                ]}
              />
            </View>
            <Text style={styles.rowValue}>${d.value}</Text>
          </View>
        );
      })}
    </View>
  );
}

const makeStyles = (colors: ColorScheme) => StyleSheet.create({
  container: {
    paddingVertical: 8,
    gap: 20,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  barTrack: {
    flex: 1,
    height: 14,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 7,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 7,
  },
  rowLabel: {
    width: 90,
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: "500",
  },
  rowValue: {
    width: 54,
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: "600",
    textAlign: "right",
  },
  empty: {
    height: 160,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 13,
  },
});