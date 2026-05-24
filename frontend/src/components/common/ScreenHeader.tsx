import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useTheme } from "../../context/ThemeContext";
import { ColorScheme } from "../../constants";
import { ReactNode } from "react";

type Props = {
  title: string;
  right?: ReactNode;
};

export default function ScreenHeader({ title, right }: Props) {
  const navigation = useNavigation<any>();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.side}
      >
        <Text style={styles.back}>‹ Back</Text>
      </TouchableOpacity>

      <Text style={styles.title}>{title}</Text>

      <View style={[styles.side, { alignItems: "flex-end" }]}>
        {right}
      </View>
    </View>
  );
}

const makeStyles = (colors: ColorScheme) => StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
  },

  title: {
    flex: 1,
    textAlign: "center",
    fontSize: 20,
    fontWeight: "700",
    color: colors.textPrimary,
  },

  side: {
    width: 60,
    justifyContent: "center",
  },

  back: {
    fontSize: 16,
    color: colors.textPrimary,
  },
});