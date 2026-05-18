import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { LineGraph } from "react-native-graph";
import { colors, typography } from "../../constants";

const RAW_DATA = [
  { x: 1, date: "Jan 1", value: 120 },
  { x: 2, date: "Jan 2", value: 140 },
  { x: 3, date: "Jan 3", value: 10 },
  { x: 4, date: "Jan 4", value: 140 },
  { x: 5, date: "Jan 5", value: 140 },
  { x: 6, date: "Jan 6", value: 145 },
  { x: 7, date: "Jan 7", value: 2 },
  { x: 8, date: "Jan 8", value: 140 },
  { x: 9, date: "Jan 9", value: 210 },
  { x: 10, date: "Jan 10", value: 200 },
  { x: 11, date: "Jan 11", value: 20 },
  { x: 12, date: "Jan 12", value: 140 },
  { x: 13, date: "Jan 13", value: 10 },
];

type GraphPoint = {
  date: Date;
  value: number;
  label?: string;
};

export function ExpenseGraph() {
  const [selected, setSelected] = useState<any>(null);

  // convert to react-native-graph format
  const points = useMemo(
    () =>
      RAW_DATA.map((p) => ({
        date: new Date(2026, 0, p.x), // use formatDateExpenseGraph after adding API
        value: p.value,
        label: p.date,
      })),
    []
  );

  const index = points.findIndex(p => p.label === selected?.label);
  const isRightSide = index > points.length / 2;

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