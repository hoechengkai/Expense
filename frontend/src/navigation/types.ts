import { NavigatorScreenParams } from "@react-navigation/native";

export type RootStackParams = {
  Main: NavigatorScreenParams<MainTabParams>;
  Auth: NavigatorScreenParams<AuthStackParams>;
};

export type AuthStackParams = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParams = {
  Dashboard: undefined;
  Expenses: NavigatorScreenParams<ExpensesStackParams>;
  Profile: undefined;
};

export type ExpensesStackParams = {
  ExpensesList: undefined;
  AddExpense: undefined;
  ExpenseDetail: { expenseId: number };
};