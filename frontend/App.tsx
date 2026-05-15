import { SafeAreaProvider } from "react-native-safe-area-context";
import AppNavigator from "./src/navigation/AppNavigator";
import { useEffect, useState } from "react";
import { useAuthStore } from "./src/store/authStore";
import { ActivityIndicator, View } from "react-native";

export default function App() {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    useAuthStore.persist.onFinishHydration(() => setHydrated(true));
    console.log("Hydrated, user:", useAuthStore.getState().user);
    if (useAuthStore.persist.hasHydrated()) {
      console.log("Already hydrated, user:", useAuthStore.getState().user);
      setHydrated(true);
    }
  }, []);

  if (!hydrated) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }
  return (
    <SafeAreaProvider>
      <AppNavigator />
    </SafeAreaProvider>
  );
} 