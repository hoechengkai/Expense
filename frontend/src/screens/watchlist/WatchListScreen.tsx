import { View, Text } from "react-native";
import AppHeader from "../../components/common/AppHeader";
import AppLayout from "../../components/common/AppLayout";

export default function WatchListScreen() {
  return (
    <AppLayout>
      <AppHeader title="Watch List" />
      <View>
        <Text>Watch List Screen</Text>
      </View>
    </AppLayout>
  );
}