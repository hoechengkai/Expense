import { View, Text } from "react-native";
import AppLayout from "../../components/common/AppLayout";
import AppHeader from "../../components/common/AppHeader";

export default function DashboardScreen() {
  return (
    <AppLayout>
      <AppHeader title="Home" />
      <View>
        <Text>Dashboard Screen</Text>
      </View>
    </AppLayout>
  );
}