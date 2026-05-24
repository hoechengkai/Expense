import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { RootStackParams } from "./types";
import { useAuthStore } from "../store/authStore";
import AuthNavigator from "./AuthNavigator";
import MainNavigator from "./MainNavigator";
import AddTransactionScreen from "../screens/Transactions/AddTransactionScreen";
import { useTheme } from "../context/ThemeContext";
import { StatusBar } from "react-native";

const RootStack = createNativeStackNavigator<RootStackParams>();

const AppNavigator = () => {
  const { isLoggedIn } = useAuthStore();
  const { colors, isDark } = useTheme();

  return (
    <>
    <StatusBar
      barStyle={isDark ? "light-content" : "dark-content"}
      backgroundColor={colors.background}
    />
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>

        {isLoggedIn ? (
          <>
            <RootStack.Screen name="Main" component={MainNavigator} />
            <RootStack.Screen
              name="AddTransaction"
              component={AddTransactionScreen}
              options={{
                presentation: "fullScreenModal",
                headerShown: true,
                headerTitle: "Add Transaction",
                headerStyle: { backgroundColor: colors.background },
                headerTintColor: colors.textPrimary,
                headerShadowVisible: false,
              }}
            />
          </>
        ) : (
          <RootStack.Screen name="Auth" component={AuthNavigator} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
    </>
  );
};

export default AppNavigator;