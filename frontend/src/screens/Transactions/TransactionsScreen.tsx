import {
  View,
  Text,
  StyleSheet,
  SectionList,
  TouchableOpacity,
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";

import AppLayout from "../../components/common/AppLayout";
import AppHeader from "../../components/common/AppHeader";
import { transactionsApi } from "../../api/transactionsApi";

import { colors, typography } from "../../constants";
import { useCallback, useState } from "react";
import { Transaction } from "../../types/transaction";
import { formatAmount } from "../../util/formatCurrency";
import { formatDateSG } from "../../util/dateUtils";
import LoadingIndicator from "../../components/common/LoadingIndicator";
import { dateSelectStyle, sharedStyles } from "../../constants/sharedStyles";
import { useDateFilter } from "../../hooks/useDateFilter";
import { getCategoryIcon } from "../../constants/categoryIcons";
import { Ionicons } from "@expo/vector-icons";

type Section = {
  sectionTitle: string;
  data: Transaction[];
};

export default function TransactionsScreen() {
  const navigation = useNavigation<any>();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [initialLoading, setInitialLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setTransactions([])
      loadTransactions(0, true);
    }, [])
  );

  const loadTransactions = async (page: number, isInitial = false) => {
    if (isInitial) setInitialLoading(true);
    else setLoadingMore(true);

    try {
      const res = await transactionsApi.getAll(page, 20);

      setTransactions(prev => [...prev, ...res.data]);

      setCurrentPage(res.page);
      setTotalPages(res.totalPages);
    } catch (err) {
      console.log("Failed to fetch transactions", err);
    } finally {
      if (isInitial) setInitialLoading(false);
      else setLoadingMore(false);
    }
  };

  const groupByDate = (transactions: Transaction[]): Section[] => {
    const map = new Map<string, Transaction[]>();

    transactions.forEach((t) => {
      const date = t.date;

      if (!map.has(date)) {
        map.set(date, []);
      }

      map.get(date)!.push(t);
    });

    return Array.from(map.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([title, data]) => ({
        sectionTitle: title,
        data: data.sort(
          (a, b) =>
            (b.createdAt ?? "").localeCompare(a.createdAt ?? "")
        ),
      }));
  };

  const sections: Section[] = groupByDate(transactions);

  if (initialLoading) {
    return (
      <AppLayout>
        <AppHeader title="Transactions" />
        <LoadingIndicator />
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
      <AppHeader title="Transactions"/>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20 }}
        renderSectionHeader={({ section }) => (
          <Text style={styles.dateHeader}>
            {formatDateSG(new Date(section.sectionTitle))}
          </Text>
        )}
        onEndReached={() => {
          if (!loadingMore && currentPage + 1 < totalPages) {
            loadTransactions(currentPage + 1);
          }
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          loadingMore ? (
            <View style={{ padding: 16 }}>
              <LoadingIndicator />
            </View>
          ) : null
        }
        renderItem={({ item }) => {
          const icon = getCategoryIcon(item.category);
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
              {/* Icon on the left */}
              <View style={[styles.iconContainer, { backgroundColor: icon.background }]}>
                <Ionicons name={icon.name as any} size={18} color={icon.color} />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{item.title}</Text>

                <View style={sharedStyles.categoryPill}>
                  <Text style={sharedStyles.categoryPillText}>
                    {item.category}
                  </Text>
                </View>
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
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontSize: typography.md,
    fontWeight: typography.semibold,
    color: colors.textPrimary,
    marginBottom: 2,
    paddingLeft: 1
  },

  amount: {
    fontSize: typography.md,
    fontWeight: typography.bold,
    color: colors.textPrimary,
  },

  viewAllPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: "flex-start",
  },

  viewAll: {
    color: colors.primary,
    fontWeight: typography.semibold,
    fontSize: typography.xs,
  },

  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.backgroundSecondary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12
  },
});