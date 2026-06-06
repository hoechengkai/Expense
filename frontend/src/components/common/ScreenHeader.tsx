import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { typography } from "../../constants";

type Props = {
  title: string;
  right?: React.ReactNode;
  onBack?: () => void;
};

export default function ScreenHeader({ title, right, onBack }: Props) {
  const navigation = useNavigation<any>();
  const { colors } = useTheme();

  return (
    <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.background }]}>
      <TouchableOpacity
        style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={onBack ?? (() => navigation.goBack())}
      >
        <Ionicons name="chevron-back" size={20} color={colors.textPrimary} />
      </TouchableOpacity>

      <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>{title}</Text>

      <View style={{ width: 36 }}>
        {right}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  headerTitle: {
    fontSize: typography.md,
    fontWeight: typography.bold,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 0.5,
  },
});