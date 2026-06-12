import { useMemo, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { LineGraph } from "react-native-graph";
import { useTheme } from "../../context/ThemeContext";
import { ColorScheme } from "../../constants/theme";
import { typography } from "../../constants";
import { formatCurrency } from "../../util/formatCurrency";

type GraphPoint = {
  date: Date;
  value: number;
  label?: string;
};

type Props = {
  data: { date: string; value: number }[];
  selectedType: string;
  range: string;
};

export function ExpenseGraph({ data, selectedType, range }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [selected, setSelected] = useState<GraphPoint | null>(null);

  const points = useMemo(() => {
    if (!Array.isArray(data)) return [];

    if (range === 'YEAR') {
      // Group by month
      const grouped = new Map<string, { total: number; date: Date }>();
      data.filter((p) => selectedType === 'EXPENSE' ? p.value < 0 : p.value > 0)
        .forEach((p) => {
        const d = new Date(p.date);
        const key = d.toLocaleDateString('en-US', { month: 'short' });
        if (!grouped.has(key)) grouped.set(key, { total: 0, date: new Date(d.getFullYear(), d.getMonth(), 1) });
        grouped.get(key)!.total += Math.abs(p.value);
      });
      return Array.from(grouped.entries())
        .map(([label, { total, date }]) => ({
          date,
          value: selectedType === 'EXPENSE' ? -total : total,
          label,
        }))
        .filter((p) => selectedType === 'EXPENSE' ? p.value < 0 : p.value > 0)
        .map((p) => ({ ...p, value: Math.abs(p.value) }))
        .sort((a, b) => a.date.getTime() - b.date.getTime());
    }

    if (range === 'ALL_TIME') {
      // Group by year
      const grouped = new Map<string, { total: number; date: Date }>();
      data.filter((p) => selectedType === 'EXPENSE' ? p.value < 0 : p.value > 0)
        .forEach((p) => {
        const d = new Date(p.date);
        const key = String(d.getFullYear());
        if (!grouped.has(key)) grouped.set(key, { total: 0, date: new Date(d.getFullYear(), 0, 1) });
        grouped.get(key)!.total += Math.abs(p.value);
      });
      return Array.from(grouped.entries())
        .map(([label, { total, date }]) => ({
          date,
          value: selectedType === 'EXPENSE' ? -total : total,
          label,
        }))
        .filter((p) => selectedType === 'EXPENSE' ? p.value < 0 : p.value > 0)
        .map((p) => ({ ...p, value: Math.abs(p.value) }))
        .sort((a, b) => a.date.getTime() - b.date.getTime());
    }

    // MONTH: per day, show every few days to avoid overlap
    return data
      .filter((p) => selectedType === 'EXPENSE' ? p.value < 0 : p.value > 0)
      .map((p) => {
        const d = new Date(p.date);
        return {
          date: d,
          value: selectedType === 'EXPENSE' ? -p.value : p.value,
          label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        };
      })
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [data, selectedType, range]);

  console.log(points)

  const getLabelInterval = () => {
    if (range === 'ALL_TIME') return 1; // show every year
    if (range === 'YEAR') return 3; // show every 3 month
    // show every 5 dayish
    return Math.max(2, Math.floor(points.length / 6));
  };

  const interval = getLabelInterval();
  const index = selected ? points.findIndex((p) => p.label === selected.label) : -1;
  const isRightSide = index > points.length / 2;

  if (!points.length) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyText}>No data for this period</Text>
      </View>
    );
  }

  if (points.length < 3) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyText}>Insufficient data for this period</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {selected && (
        <View
          style={[styles.tooltip, isRightSide ? { left: 16 } : { right: 16 }]}
          pointerEvents="none"
        >
          <Text style={styles.tooltipDate}>{selected.label}</Text>
          <Text style={styles.tooltipValue}>{formatCurrency(selected.value)}</Text>
        </View>
      )}

      <LineGraph
        style={styles.graph}
        points={points}
        animated
        color={colors.primary}
        gradientFillColors={[
          `${colors.primary}55`,
          `${colors.primary}22`,
          "transparent",
        ]}
        enablePanGesture
        onPointSelected={(point: GraphPoint) => setSelected(point)}
        onGestureEnd={() => setSelected(null)}
      />

      <View style={styles.xAxis}>
        {points.map((p, i) => {
          if (i % interval !== 0) return null;
          return (
            <Text key={i} style={styles.axisLabel}>{p.label}</Text>
          );
        })}
      </View>
    </View>
  );
}

const makeStyles = (colors: ColorScheme) => StyleSheet.create({
  container: {
    height: 260,
  },

  graph: {
    flex: 1,
  },

  emptyText: {
    textAlign: "center",
    marginTop: 100,
    color: colors.textMuted,
  },

  tooltip: {
    position: "absolute",
    backgroundColor: "rgba(0,0,0,0.75)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    flexDirection: "row",
    gap: 8,
    zIndex: 999,
  },

  tooltipDate: {
    color: colors.white,
    fontSize: typography.xs,
    opacity: 0.7,
  },

  tooltipValue: {
    color: colors.white,
    fontSize: typography.xs,
    fontWeight: "700",
  },

  xAxis: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
    paddingHorizontal: 10,
  },

  axisLabel: {
    fontSize: 10,
    color: colors.textMuted,
  },
});