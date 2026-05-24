import { View, Text, StyleSheet } from "react-native";
import { typography } from "../../constants";
import { useTheme } from "../../context/ThemeContext";

type Props = {
  title: string;
  rightComponent?: React.ReactNode;
};

export default function AppHeader({ title, rightComponent }: Props) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
      {rightComponent && (
        <View style={styles.right}>
          {rightComponent}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: typography.xxl,
    fontWeight: typography.bold,
  },
  right: {
    justifyContent: "center",
    alignItems: "flex-end",
  },
});