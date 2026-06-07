import { View, Text, StyleSheet, SectionList, TouchableOpacity } from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";

import AppLayout from "../../components/common/AppLayout";
import AppHeader from "../../components/common/AppHeader";
import { transactionsApi } from "../../api/transactionsApi";

import { typography } from "../../constants";
import { useCallback, useRef, useState } from "react";
import { Transaction } from "../../types/transaction";
import { formatAmount } from "../../util/formatCurrency";
import { formatDateSG } from "../../util/dateUtils";
import LoadingIndicator from "../../components/common/LoadingIndicator";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { ColorScheme } from "../../constants/theme";
import { categoriesApi } from "../../api/categoriesApi";
import { Category } from "../../types/category";
import { getCategoryData } from "../../util/categoryUtils";
import { SkeletonList } from "../../components/common/SkeletonList";

type Section = {
  sectionTitle: string;
  data: Transaction[];
};

export default function TransactionsScreen() {
  const navigation = useNavigation<any>();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const hasLoadedOnce = useRef(false);

  const { colors } = useTheme();
  const styles = makeStyles(colors);

  useFocusEffect(
    useCallback(() => {
      loadTransactions(0, true);
      categoriesApi.getAll().then(setCategories);
    }, [])
  );

  const loadTransactions = async (page: number, isInitial = false) => {
    let loadingTimer: ReturnType<typeof setTimeout> | null = null;

    if (isInitial) {
      // Show skeleton after 300ms if still loading
      loadingTimer = setTimeout(() => setInitialLoading(true), 300);
    } else {
      setLoadingMore(true);
    }

    try {
      const res = await transactionsApi.getAll(page, 20);
      if (isInitial) setTransactions(res.data);
      else setTransactions(prev => [...prev, ...res.data]);
      setCurrentPage(res.page);
      setTotalPages(res.totalPages);
    } catch (err) {
      console.log("Failed to fetch transactions", err);
    } finally {
      if (loadingTimer) clearTimeout(loadingTimer);
      if (isInitial) {
        setInitialLoading(false);
        hasLoadedOnce.current = true;
      } else {
        setLoadingMore(false);
      }
    }
  };

  const groupByDate = (transactions: Transaction[]): Section[] => {
    const map = new Map<string, Transaction[]>();

    transactions.forEach((t) => {
      const date = t.date;
      if (!map.has(date)) map.set(date, []);
      map.get(date)!.push(t);
    });

    return Array.from(map.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([title, data]) => ({
        sectionTitle: title,
        data: data.sort((a, b) =>
          (b.createdAt ?? "").localeCompare(a.createdAt ?? "")
        ),
      }));
  };

  const sections: Section[] = groupByDate(transactions);

  if (initialLoading) {
    return (
      <AppLayout>
        <AppHeader title="Transactions" />
        <SkeletonList colors={colors} />
      </AppLayout>
    );
  }

  if (sections.length === 0) {
    return (
      <AppLayout>
        <AppHeader title="Transactions" />
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No transactions yet</Text>
          <Text style={styles.emptySubtitle}>
            Start tracking your spending by adding your first transaction
          </Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => navigation.navigate("AddTransaction")}
            activeOpacity={0.8}
          >
            <Text style={styles.emptyButtonText}>+ Add your first transaction</Text>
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
        keyExtractor={(item, index) => `${item.id}-${index}`}
        contentContainerStyle={styles.listContent}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => (
          <Text style={styles.dateHeader}>
            {formatDateSG(new Date(section.sectionTitle))}
          </Text>
        )}
        renderSectionFooter={() => <View style={{ height: 8 }} />}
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
        renderItem={({ item, index, section }) => {
          const cat = getCategoryData(item.category, categories, colors.textSecondary, colors.backgroundSecondary);
          const isFirst = index === 0;
          const isLast = index === section.data.length - 1;
          const isOnly = section.data.length === 1;

          return (
            <TouchableOpacity
              style={[
                styles.txRow,
                isFirst && styles.txFirst,
                isLast && styles.txLast,
                isOnly && styles.txOnly,
                !isLast && styles.txDivider,
              ]}
              activeOpacity={0.6}
              onPress={() =>
                navigation.navigate("TransactionDetail", {
                  transactionId: item.id,
                })
              }
            >
              <View style={[styles.iconContainer, { backgroundColor: cat.background }]}>
                <Ionicons name={cat.icon as any} size={18} color={cat.color} />
              </View>

              <View style={{ flex: 1 }}>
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

const makeStyles = (colors: ColorScheme) => StyleSheet.create({
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 40,
  },

  // Empty state
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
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
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  emptyButtonText: {
    color: colors.white,
    fontSize: typography.sm,
    fontWeight: typography.semibold,
  },

  // Section header
  dateHeader: {
    fontSize: typography.xs,
    fontWeight: typography.bold,
    color: colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginTop: 20,
    marginBottom: 8,
    marginLeft: 4,
  },

  // Grouped rows
  txRow: {
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
  },
  txFirst: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  txLast: {
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  txOnly: {
    borderRadius: 16,
  },
  txDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  // Row content
  iconContainer: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: typography.sm,
    fontWeight: typography.semibold,
    color: colors.textPrimary,
  },
  category: {
    fontSize: typography.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  amount: {
    fontSize: typography.sm,
    fontWeight: typography.bold,
  },
});