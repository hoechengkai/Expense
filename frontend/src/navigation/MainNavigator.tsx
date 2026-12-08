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
          height: 64 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 7,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          elevation: 0,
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
              size={21}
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
              width: 46,
              height: 40,
              borderRadius: 11,
              backgroundColor: colors.primary,
              justifyContent: "center",
              alignItems: "center",
              borderWidth: 0,
              marginTop: 4,
            }}>
              <Text style={{ color: "white", fontSize: 26, lineHeight: 28, fontWeight: "300", includeFontPadding: false }}>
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
