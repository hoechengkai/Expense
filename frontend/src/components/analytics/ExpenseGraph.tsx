import { useMemo, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { LineGraph } from "react-native-graph";
import { colors, typography } from "../../constants";

type GraphPoint = {
  date: Date;
  value: number;
  label?: string;
};

type Props = {
  data: {
    date: string;
    value: number;
  }[];
  selectedType: string;
};

export function ExpenseGraph({ data, selectedType }: Props) {
  const [selected, setSelected] = useState<any>(null);

  // convert to react-native-graph format
  const points = useMemo(() => {
    if (!Array.isArray(data)) return [];

    return data
      .filter((p) => selectedType === "EXPENSE" ? p.value < 0 : p.value > 0)
      .map((p) => {
        const d = new Date(p.date);
        return {
          date: d,
          value: selectedType === "EXPENSE" ? -p.value : p.value,
          label: d.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
        };
      });
  }, [data, selectedType]);
  console.log(points)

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

  if (points.length < 3) {
    return (
      <View style={styles.container}>
        <Text style={{ textAlign: "center", marginTop: 100, color: "#888" }}>
          Insufficient data for this period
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
      
      {/* By commenting out : if (!isExactPointInsidePixelRatio) continue in createGraphPathBase 
      (node_modules/react-native-graph/src/CreateGraphPath.ts) it's the same algorithm as the 
      previous versions of the lib. THIS FIXES THE GRAPH*/}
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