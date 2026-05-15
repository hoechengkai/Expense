import {
  View,
  Text,
  StyleSheet,
  SectionList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";

import AppLayout from "../../components/common/AppLayout";
import AppHeader from "../../components/common/AppHeader";
import { transactionsApi } from "../../api/transactionsApi";

import { colors, typography } from "../../constants";
import { cardShadow } from "../../constants/shadow";
import { useCallback, useState } from "react";
import { Transaction } from "../../types/transaction";
import { formatAmount } from "../../util/formatCurrency";

type Section = {
  sectionTitle: string;
  data: Transaction[];
};

export default function TransactionsScreen() {
  const navigation = useNavigation<any>();
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadTransactions();
    }, [])
  );

  const loadTransactions = async () => {
    try {
      const res = await transactionsApi.getAll();
      const grouped = groupByDate(res.content);
      setSections(grouped);
    } catch (err) {
      console.log("Failed to fetch transactions", err);
    } finally {
      setLoading(false);
    }
  };

  const groupByDate = (transactions: any[]): Section[] => {
    const map = new Map<string, Transaction[]>();

    transactions.forEach((t) => {
      const date = t.date

      if (!map.has(date)) {
        map.set(date, []);
      }

      map.get(date)!.push({
        id: t.id,
        title: t.title,
        amount: t.amount,
        category: t.category ?? "Other",
        createdAt: t.createdAt,
        type: t.type,
        description: "",
        date: ""
      });
    });

    return Array.from(map.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([title, data]) => ({
        sectionTitle: title,
        data: data.sort((a, b) =>
          b.createdAt?.localeCompare(a.createdAt ?? "") ?? 0
        ),
      }));
  };

  if (loading) {
    return (
      <AppLayout>
        <AppHeader title="Transactions" />

        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.textPrimary} />
        </View>
      </AppLayout>
    );
  }

  if (sections.length === 0) {
    return (
      <AppLayout>
        <AppHeader title="Transactions" />

        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>💸</Text>

          <Text style={styles.emptyTitle}>
            No transactions yet
          </Text>

          <Text style={styles.emptySubtitle}>
            Start tracking your spending by adding your first transaction
          </Text>

          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => navigation.navigate("AddTransaction")}
            activeOpacity={0.8}
          >
            <Text style={styles.emptyButtonText}>
              + Add your first transaction
            </Text>
          </TouchableOpacity>
        </View>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <AppHeader title="Transactions" />
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20 }}
        renderSectionHeader={({ section }) => (
          <Text style={styles.dateHeader}>
            {new Date(section.sectionTitle).toLocaleDateString("en-SG", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </Text>
        )}
        renderItem={({ item }) => {
          return (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.7}
              onPress={() =>
                navigation.navigate("TransactionDetail", {
                  transactionId: item.id,
                })
              }
            >
              <View>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.category}>{item.category}</Text>
              </View>

              <Text style={[
                styles.amount,
                { color: item.type === "INCOME" ? colors.success : colors.error }
              ]}>
                {formatAmount(Number(item.amount || 0), item.type)}
              </Text>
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

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },

  emptyEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },

  emptyTitle: {
    fontSize: typography.xl,
    fontWeight: typography.bold,
    color: colors.textPrimary,
    textAlign: "center",
  },

  emptySubtitle: {
    fontSize: typography.sm,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },

  emptyButton: {
    marginTop: 24,
    backgroundColor: colors.textPrimary,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
  },

  emptyButtonText: {
    color: colors.white,
    fontSize: typography.sm,
    fontWeight: typography.semibold,
  },

  dateHeader: {
    fontSize: typography.sm,
    fontWeight: typography.bold,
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
    fontSize: typography.lg,
    fontWeight: typography.semibold,
    color: colors.textPrimary,
  },

  category: {
    fontSize: typography.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },

  amount: {
    fontSize: typography.md,
    fontWeight: typography.bold,
    color: colors.textPrimary,
  },
});