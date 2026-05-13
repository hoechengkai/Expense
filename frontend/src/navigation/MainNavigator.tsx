import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { MainTabParams, ExpensesStackParams } from "./types";
import DashboardScreen from "../screens/dashboard/DashboardScreen";
import ExpensesScreen from "../screens/expenses/ExpensesScreen";
import AddExpenseScreen from "../screens/expenses/AddExpensesScreen";
import ExpenseDetailScreen from "../screens/expenses/ExpensesDetailScreen";
import ProfileScreen from "../screens/profiles/ProfileScreen";

const Tab = createBottomTabNavigator<MainTabParams>();
const ExpensesStack = createNativeStackNavigator<ExpensesStackParams>();

const ExpensesNavigator = () => (
  <ExpensesStack.Navigator screenOptions={{ headerShown: false }}>
    <ExpensesStack.Screen name="ExpensesList" component={ExpensesScreen} />
    <ExpensesStack.Screen name="AddExpense" component={AddExpenseScreen} />
    <ExpensesStack.Screen name="ExpenseDetail" component={ExpenseDetailScreen} />
  </ExpensesStack.Navigator>
);

const MainNavigator = () => (
  <Tab.Navigator screenOptions={{ headerShown: false }}>
    <Tab.Screen name="Dashboard" component={DashboardScreen} />
    <Tab.Screen name="Expenses" component={ExpensesNavigator} />
    <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
);

export default MainNavigator;