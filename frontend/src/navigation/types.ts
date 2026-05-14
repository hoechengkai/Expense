import { NavigatorScreenParams } from "@react-navigation/native";

export type RootStackParams = {
  Main: NavigatorScreenParams<MainTabParams>;
  Auth: NavigatorScreenParams<AuthStackParams>;
  AddExpense: undefined;
};

export type AuthStackParams = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParams = {
  Home: undefined;
  Expenses: NavigatorScreenParams<ExpensesStackParams>;
  WatchList: undefined;
  Profile: NavigatorScreenParams<ProfileStackParams>;
  AddExpenseFake: undefined;
};

export type ExpensesStackParams = {
  ExpensesList: undefined;
  ExpenseDetail: { expenseId: number };
};

export type ProfileStackParams = {
  ProfileMain: undefined;
  AccountSettings: undefined;
  Notifications: undefined;
};