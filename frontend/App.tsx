import { SafeAreaProvider } from "react-native-safe-area-context";
import AppNavigator from "./src/navigation/AppNavigator";
import { useEffect, useState } from "react";
import { useAuthStore } from "./src/store/authStore";
import LoadingIndicator from "./src/components/common/LoadingIndicator";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { ThemeProvider } from "./src/context/ThemeContext";
import client from "./src/api/client";

export default function App() {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const restore = async () => {
      const session = useAuthStore.getState().session;
      if (session) {
        await client.auth.setSession({
          access_token: session.access_token,
          refresh_token: session.refresh_token,
        });
      }
      setHydrated(true);
    };

    useAuthStore.persist.onFinishHydration(() => restore());

    if (useAuthStore.persist.hasHydrated()) {
      restore();
    }
  }, []);

  if (!hydrated) {
    return <LoadingIndicator />;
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