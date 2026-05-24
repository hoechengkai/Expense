import { SafeAreaView } from "react-native-safe-area-context";
import { View } from "react-native";
import { useTheme } from "../../context/ThemeContext";

type Props = {
  children: React.ReactNode;
};

export default function AppLayout({ children }: Props) {
  const { colors } = useTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <View style={{ flex: 1 }}>{children}</View>
    </SafeAreaView>
  );
}