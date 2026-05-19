import { useMemo, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { LineGraph } from "react-native-graph";
import { colors, typography } from "../../constants";
import { useEffect } from "react";
import { analyticApi } from "../../api/analyticApi";

type GraphPoint = {
  date: Date;
  value: number;
  label?: string;
};

type Range = "MONTH" | "YEAR" | "ALL_TIME";

type Props = {
  range: Range;
  month: number | null;
  year: number | null;
};

export function ExpenseGraph({range, month, year}: Props) {
  const [selected, setSelected] = useState<any>(null);
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      console.log(range, month, year)
      const res = await analyticApi.getNet({
        range,
        month,
        year,
      });
      console.log(res)
      const safeData = Array.isArray(res?.data ?? res)
      ? (res.data ?? res)
      : [];

      setData(safeData);
    };

    fetchData();
  }, [range, month, year]);

  // convert to react-native-graph format
  const points = useMemo(() => {
    if (!Array.isArray(data)) return [];

    return data
      .filter(Boolean)
      .map((p) => {
        const d = new Date(p.date);

        return {
          date: d,
          value: p.value,
          label: d.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
        };
      });
  }, [data]);

  const index = points.findIndex(p => p.label === selected?.label);
  const isRightSide = index > points.length / 2;
  
  if (!points.length) {
    return (
      <View style={styles.container}>
        <Text style={{ textAlign: "center", marginTop: 100, color: "#888" }}>
          No data for this period
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Tooltip */}
      {selected && (
        <View style={[styles.tooltip, isRightSide ? { left: 16 } : { right: 16 },]} pointerEvents="none">
          <Text style={styles.tooltipDate}>
            {selected.label}
          </Text>
          <Text style={styles.tooltipValue}>
            ${selected.value}
          </Text>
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
        onPointSelected={(point: GraphPoint) => {
          setSelected(point);
        }}
        onGestureEnd={() => {
          setSelected(null);
        }}
      />
      <View style={styles.xAxis}>
        {points.map((p, i) => {
          if (i % 2 !== 0) return null;

          return (
            <Text key={i} style={styles.axisLabel}>
              {p.label}
            </Text>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 260,
  },

  graph: {
    flex: 1,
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
    elevation: 999,
  },

  tooltipDate: {
    color: "#fff",
    fontSize: typography.xs,
    opacity: 0.7,
  },

  tooltipValue: {
    color: "#fff",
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
    color: "#888",
  }
});