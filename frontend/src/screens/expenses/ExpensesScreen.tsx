import {
  View,
  Text,
  StyleSheet,
  SectionList,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";

import AppLayout from "../../components/common/AppLayout";
import AppHeader from "../../components/common/AppHeader";

import { colors } from "../../constants";
import { cardShadow } from "../../constants/shadow";

type Expense = {
  id: string;
  title: string;
  amount: number;
  category: string;
};

type Section = {
  title: string;
  data: Expense[];
};

// TODO: Fetch expenses from backend instead of hardcoding
const DATA: Section[] = [
  {
    title: "14 May 2026",
    data: [
      { id: "1", title: "Lunch", amount: 12.5, category: "Food" },
      { id: "2", title: "Grab", amount: 8.2, category: "Transport" },
    ],
  },
  {
    title: "13 May 2026",
    data: [
      { id: "3", title: "Netflix", amount: 15, category: "Entertainment" },
    ],
  },
];

export default function ExpensesScreen() {
  const navigation = useNavigation<any>();

  return (
    <AppLayout>
      <AppHeader title="Expenses" />
      <SectionList
        sections={DATA}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20 }}
        renderSectionHeader={({ section }) => (
          <Text style={styles.dateHeader}>{section.title}</Text>
        )}
        renderItem={({ item }) => {
          return (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.7}
              onPress={() =>
                navigation.navigate("ExpenseDetail", {
                  expenseId: item.id,
                })
              }
            >
              <View>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.category}>{item.category}</Text>
              </View>

              <Text style={styles.amount}>-${item.amount}</Text>
            </TouchableOpacity>
          );
        }}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundSecondary,
  },

  dateHeader: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.textSecondary,
    marginTop: 15,
    marginBottom: 10,
  },

  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    ...cardShadow,
  },

  title: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
  },

  category: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },

  amount: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.textPrimary,
  },
});