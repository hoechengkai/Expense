import { useMemo, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { LineGraph } from "react-native-graph";
import { useTheme } from "../../context/ThemeContext";
import { ColorScheme } from "../../constants/theme";
import { typography } from "../../constants";
import { formatCurrency } from "../../util/formatCurrency";
import { months } from "../../constants/date"; 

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
    if (!Array.isArray(data) || data.length === 0) return [];

    if (range === 'YEAR') {
      const grouped = new Map<string, number>();
      data
        .filter((p) => selectedType === 'EXPENSE' ? p.value < 0 : p.value > 0)
        .forEach((p) => {
          const d = new Date(p.date + 'T00:00:00');
          const key = d.toLocaleDateString('en-US', { month: 'short' });
          grouped.set(key, (grouped.get(key) ?? 0) + Math.abs(p.value));
        });

      const firstDate = new Date(data[0].date + 'T00:00:00');
      const year = firstDate.getFullYear();

      return months.map((month, i) => ({
        date: new Date(year, i, 1),
        value: grouped.get(month) ?? 0.01,
        label: month,
      }));
    }

    if (range === 'ALL_TIME') {
      const grouped = new Map<string, { total: number; date: Date }>();
      data
        .filter((p) => selectedType === 'EXPENSE' ? p.value < 0 : p.value > 0)
        .forEach((p) => {
          const d = new Date(p.date + 'T00:00:00');
          const key = String(d.getFullYear());
          if (!grouped.has(key)) grouped.set(key, { total: 0, date: new Date(d.getFullYear(), 0, 1) });
          grouped.get(key)!.total += Math.abs(p.value);
        });
      return Array.from(grouped.entries())
        .map(([label, { total, date }]) => ({ date, value: total, label }))
        .sort((a, b) => a.date.getTime() - b.date.getTime());
    }

    // MONTH: fill every day so the library has a uniform dataset
    const grouped = new Map<string, number>();
    data
      .filter((p) => selectedType === 'EXPENSE' ? p.value < 0 : p.value > 0)
      .forEach((p) => {
        const d = new Date(p.date + 'T00:00:00');
        const key = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        grouped.set(key, (grouped.get(key) ?? 0) + Math.abs(p.value));
      });

    const firstDate = new Date(data[0].date + 'T00:00:00');
    const year = firstDate.getFullYear();
    const month = firstDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    return Array.from({ length: daysInMonth }, (_, i) => {
      const date = new Date(year, month, i + 1);
      const label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      return {
        date,
        value: grouped.get(label) ?? 0.01,
        label,
      };
    });
  }, [data, selectedType, range]);

  const getLabelInterval = () => {
    if (range === 'ALL_TIME') return 1;
    if (range === 'YEAR') return 2;
    return 7;
  };

  const interval = getLabelInterval();
  const index = selected ? points.findIndex((p) => p.label === selected.label) : -1;
  const isRightSide = index > points.length / 2;

  const realPoints = points.filter(p => p.value > 0.01);

  if (!realPoints.length) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyText}>No data for this period</Text>
      </View>
    );
  }

  // if (realPoints.length < 3) {
  //   return (
  //     <View style={styles.container}>
  //       <Text style={styles.emptyText}>Insufficient data for this period</Text>
  //     </View>
  //   );
  // }

  return (
    <View style={styles.container}>
      {selected && selected.value > 0.01 && (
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