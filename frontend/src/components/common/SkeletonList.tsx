import { View } from "react-native";

function SkeletonRow({ colors }: { colors: any }) {
  return (
    <View style={{
      backgroundColor: colors.surface,
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 14,
      paddingHorizontal: 16,
      gap: 12,
      borderRadius: 16,
      marginBottom: 8,
    }}>
      <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: colors.border }} />
      <View style={{ flex: 1, gap: 6 }}>
        <View style={{ width: "50%", height: 12, borderRadius: 6, backgroundColor: colors.border }} />
        <View style={{ width: "30%", height: 10, borderRadius: 5, backgroundColor: colors.border }} />
      </View>
      <View style={{ width: 60, height: 12, borderRadius: 6, backgroundColor: colors.border }} />
    </View>
  );
}

export function SkeletonList({ colors }: { colors: any }) {
  return (
    <View style={{ paddingHorizontal: 20, paddingTop: 8 }}>
      {[...Array(8)].map((_, i) => (
        <SkeletonRow key={i} colors={colors} />
      ))}
    </View>
  );
}