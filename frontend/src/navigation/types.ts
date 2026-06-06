import { NavigatorScreenParams } from "@react-navigation/native";

export type RootStackParams = {
  Main: NavigatorScreenParams<MainTabParams>;
  Auth: NavigatorScreenParams<AuthStackParams>;
  Transactions: undefined;
  AddTransaction: undefined;
  ManageCategories: undefined;
  AddCategory: undefined;
};

export type AuthStackParams = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParams = {
  Home: undefined;
  Transactions: NavigatorScreenParams<TransactionsStackParams>;
  Analytics: undefined
  Profile: NavigatorScreenParams<ProfileStackParams>;
  AddTransactionFake: undefined;
};

export type TransactionsStackParams = {
  TransactionsList: undefined;
  TransactionDetail: { transactionId: string };
};

export type ProfileStackParams = {
  ProfileMain: undefined;
  AccountSettings: undefined;
  Notifications: undefined;
};