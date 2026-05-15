import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MainTabParams, TransactionsStackParams } from "./types";
import DashboardScreen from "../screens/dashboard/DashboardScreen";
import ProfileScreen from "../screens/profiles/ProfileScreen";
import { colors, typography } from "../constants";
import WatchListScreen from "../screens/watchlist/WatchListScreen";
import TransactionsScreen from "../screens/Transactions/TransactionsScreen";
import TransactionDetailScreen from "../screens/Transactions/TransactionDetailScreen";

const Tab = createBottomTabNavigator<MainTabParams>();
const TransactionsStack = createNativeStackNavigator<TransactionsStackParams>();

const TransactionsNavigator = () => (
  <TransactionsStack.Navigator screenOptions={{ headerShown: false }}>
    <TransactionsStack.Screen name="TransactionsList" component={TransactionsScreen} />
    <TransactionsStack.Screen name="TransactionDetail" component={TransactionDetailScreen} />
  </TransactionsStack.Navigator>
);

const MainNavigator = () => {

  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator screenOptions={{ 
      headerShown: false,
      tabBarStyle: {
        height: 60 + insets.bottom,
        paddingBottom: insets.bottom,
      }}}
    >
    <Tab.Screen
      name="Home"
      component={DashboardScreen}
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
      component={DashboardScreen}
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
      name="WatchList" 
      component={WatchListScreen}
      options={{
        tabBarLabel: "Watch List",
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
      component={ProfileScreen}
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
)};

export default MainNavigator;