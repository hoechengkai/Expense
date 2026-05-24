import { ActivityIndicator, View, StyleSheet } from "react-native";
import { useTheme } from "../../context/ThemeContext";

export default function LoadingIndicator() {
  const { colors } = useTheme();
  return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={colors.textPrimary} />
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
})