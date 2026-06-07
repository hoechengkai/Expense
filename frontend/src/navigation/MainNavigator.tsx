import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MainTabParams, ProfileStackParams, TransactionsStackParams } from "./types";
import ProfileScreen from "../screens/profiles/ProfileScreen";
import { colors, typography } from "../constants";
import TransactionsScreen from "../screens/Transactions/TransactionsScreen";
import TransactionDetailScreen from "../screens/Transactions/TransactionDetailScreen";
import AnalyticsScreen from "../screens/analytics/AnalyticsScreen";
import HomeScreen from "../screens/home/HomeScreen";
import { useTheme } from "../context/ThemeContext";

const Tab = createBottomTabNavigator<MainTabParams>();
const TransactionsStack = createNativeStackNavigator<TransactionsStackParams>();
const ProfileStack = createNativeStackNavigator<ProfileStackParams>();

const ProfileNavigator = () => (
  <ProfileStack.Navigator initialRouteName="ProfileMain" screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
    <ProfileStack.Screen name="ProfileMain" component={ProfileScreen} />
  </ProfileStack.Navigator>
);

const TransactionsNavigator = () => (
  <TransactionsStack.Navigator initialRouteName="TransactionsList" screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
    <TransactionsStack.Screen name="TransactionsList" component={TransactionsScreen} />
    <TransactionsStack.Screen name="TransactionDetail" component={TransactionDetailScreen} />
  </TransactionsStack.Navigator>
);

const MainNavigator = () => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.unfocused,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? "home" : "home-outline"}
              size={typography.xxl}
              color={focused ? colors.primary : colors.unfocused}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Transactions"
        component={TransactionsNavigator}
        listeners={({ navigation }) => ({
          tabPress: () => {
            navigation.navigate("Transactions", {
              screen: "TransactionsList",
            });
          },
        })}
        options={{
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? "receipt" : "receipt-outline"}
              size={typography.xxl}
              color={focused ? colors.primary : colors.unfocused}
            />
          ),
        }}
      />
      <Tab.Screen
        name="AddTransactionFake"
        component={HomeScreen}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            navigation.getParent()?.navigate("AddTransaction");
          },
        })}
        options={{
          tabBarLabel: "",
          tabBarIcon: () => (
            <View style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              backgroundColor: colors.primary,
              justifyContent: "center",
              alignItems: "center",
              marginBottom: 20,
              shadowColor: "#000",
              shadowOpacity: 0.2,
              shadowRadius: 6,
              elevation: 5,
            }}>
              <Text style={{ color: "white", fontSize: typography.xxl, lineHeight: 30, includeFontPadding: false }}>
                +
              </Text>
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Analytics"
        component={AnalyticsScreen}
        options={{
          tabBarLabel: "Analytics",
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? "bar-chart" : "bar-chart-outline"}
              size={typography.xxl}
              color={focused ? colors.primary : colors.unfocused}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileNavigator}
        options={{
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? "person" : "person-outline"}
              size={typography.xxl}
              color={focused ? colors.primary : colors.unfocused}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default MainNavigator;