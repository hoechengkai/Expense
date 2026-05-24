import { SafeAreaProvider } from "react-native-safe-area-context";
import AppNavigator from "./src/navigation/AppNavigator";
import { useEffect, useState } from "react";
import { useAuthStore } from "./src/store/authStore";
import LoadingIndicator from "./src/components/common/LoadingIndicator";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { ThemeProvider } from "./src/context/ThemeContext";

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
      <LoadingIndicator />
    );
  }
  return (
    <ThemeProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <AppNavigator />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ThemeProvider>
  );
} 