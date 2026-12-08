import { View, Text, StyleSheet, SectionList, TouchableOpacity, TextInput } from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";

import AppLayout from "../../components/common/AppLayout";
import AppHeader from "../../components/common/AppHeader";
import { transactionsApi } from "../../api/transactionsApi";

import { typography } from "../../constants";
import { useCallback, useRef, useState } from "react";
import { Transaction } from "../../types/transaction";
import { formatAmount } from "../../util/formatCurrency";
import { filterToDateRange, formatDateSG } from "../../util/dateUtils";
import LoadingIndicator from "../../components/common/LoadingIndicator";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { ColorScheme } from "../../constants/theme";
import { categoriesApi } from "../../api/categoriesApi";
import { Category } from "../../types/category";
import { getCategoryData } from "../../util/categoryUtils";
import { SkeletonList } from "../../components/common/SkeletonList";
import { Modal, ScrollView } from "react-native";
import { useTransactionFilter } from "../../hooks/useTransactionFilter";
import RangeSelectorModal from "../../components/analytics/RangeSelectorModal";
import { makeDateSelectStyles } from "../../constants/sharedStyles";
import { useSafeAreaInsets } from "react-native-safe-area-context";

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

  // filter by date
  const filter = useTransactionFilter();
  const insets = useSafeAreaInsets();
  const dateSelectStyle = makeDateSelectStyles(colors, insets);

  // filter by category
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [pendingCategories, setPendingCategories] = useState<string[]>([]);
  const [appliedCategories, setAppliedCategories] = useState<string[]>([]);

  // search
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [totalElements, setTotalElements] = useState(0);

  useFocusEffect(
    useCallback(() => {
      loadTransactions(0, true);
      categoriesApi.getAll().then(setCategories);
    }, [filter.range, filter.date, filter.month, filter.year, appliedCategories, debouncedSearch])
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
      const { startDate, endDate } = filterToDateRange(
        filter.range,
        filter.date,
        filter.month,
        filter.year,
      );
      const res = await transactionsApi.getAll(page, 20, startDate, endDate, appliedCategories, debouncedSearch);
      console.log(res)
      if (isInitial) setTransactions(res.data);
      else setTransactions(prev => [...prev, ...res.data]);
      setCurrentPage(res.page);
      setTotalPages(res.totalPages);
      setTotalElements(res.totalElements);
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

  const visibleTransactions = transactions.filter(t => {
    const cat = categories.find(c => c.name === t.category);
    return !cat || !cat.hidden;
  });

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

  const sections: Section[] = groupByDate(visibleTransactions);

  if (initialLoading) {
    return (
      <AppLayout>
        <AppHeader title="Transactions" />
        <SkeletonList colors={colors} />
      </AppLayout>
    );
  }

  const isFiltered = filter.activeFilter !== "ALL_TIME" || appliedCategories.length > 0;
  const hasNoApiResults = !initialLoading && sections.length === 0;

  function handleSearchChange(text: string) {
    setSearchText(text);
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      setDebouncedSearch(text);
    }, 50);
  }

  function handleSearchClose() {
    setSearchOpen(false);
    setSearchText("");
    setDebouncedSearch("");
  }

  return (
    <AppLayout>
      <View style={styles.headerRow}>
        <AppHeader title="Transactions" />
        <TouchableOpacity
          onPress={() => {
            if (searchOpen) {
              handleSearchClose();
            } else {
              setSearchOpen(true);
            }
          }}  
          style={styles.searchIconBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name={searchOpen ? "close" : "search"}
            size={20}
            color={colors.textPrimary}
          />
        </TouchableOpacity>
      </View>

      {searchOpen && (
        <View style={styles.searchBar}>
          <Ionicons name="search" size={16} color={colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search transactions..."
            placeholderTextColor={colors.textSecondary}
            value={searchText}
            onChangeText={handleSearchChange}
            autoFocus
            returnKeyType="search"
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => handleSearchChange("")}>
              <Ionicons name="close-circle" size={16} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* FILTER ROW - always visible */}
      <View style={styles.filterRow}>
        {/* CATEGORY PILL */}
        <TouchableOpacity
          style={[styles.filterPill, appliedCategories.length > 0 && styles.filterPillActive]}
          onPress={() => {
            setPendingCategories(appliedCategories);
            setCategoryModalOpen(true);
          }}
        >
          <Text style={[styles.filterPillText, appliedCategories.length > 0 && styles.filterPillTextActive]}>
            {appliedCategories.length === 0
              ? "Category"
              : appliedCategories.length === 1
                ? appliedCategories[0]
                : `${appliedCategories.length} categories`}
          </Text>
          {appliedCategories.length > 0 ? (
            <TouchableOpacity
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              onPress={(e) => { e.stopPropagation(); setAppliedCategories([]); }}
            >
              <Ionicons name="close" size={12} color={colors.white} style={{ marginLeft: 4 }} />
            </TouchableOpacity>
          ) : (
            <Ionicons name="chevron-down" size={12} color={colors.textPrimary} style={{ marginLeft: 4 }} />
          )}
        </TouchableOpacity>

        {/* DATE PILL */}
        <TouchableOpacity style={styles.filterPill} onPress={filter.openDropdown}>
          <Text style={styles.filterPillText}>{filter.selectedLabel}</Text>
          <Ionicons name="chevron-down" size={12} color={colors.textPrimary} style={{ marginLeft: 4 }} />
        </TouchableOpacity>
      </View>

      {/* CONTENT */}
      {hasNoApiResults ? (
        <View style={styles.emptyContainer}>
          {isFiltered ? (
            <>
              <Text style={styles.emptyTitle}>No results</Text>
              <Text style={styles.emptySubtitle}>No transactions match your current filters</Text>
            </>
          ) : (
            <>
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
            </>
          )}
        </View>
      ) : (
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
          renderSectionFooter={() => <View style={{ height: 28 }} />}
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
                onPress={() => navigation.navigate("TransactionDetail", { transactionId: item.id })}
              >
                <View style={[styles.iconContainer, { backgroundColor: cat.background }]}>
                  <Ionicons name={cat.icon as any} size={18} color={cat.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{item.title}</Text>
                  <Text style={styles.category}>{item.category}</Text>
                </View>
                <Text style={[styles.amount, { color: item.type === "INCOME" ? colors.success : colors.error }]}>
                  {formatAmount(Number(item.amount || 0), item.type)}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      )}

      {/* DROPDOWN */}
      <Modal visible={filter.dropdownOpen} transparent animationType="fade">
        <View style={dateSelectStyle.modalRoot}>
          <TouchableOpacity style={dateSelectStyle.backdrop} onPress={filter.dismissDropdown} />
          <View style={dateSelectStyle.sheet}>
            <View style={dateSelectStyle.handle} />
            <Text style={dateSelectStyle.sheetTitle}>Filter by</Text>
            {filter.FILTER_OPTIONS.map((opt) => {
              const isActive = filter.activeFilter === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  style={[dateSelectStyle.sheetItem, isActive && dateSelectStyle.sheetItemActive]}
                  onPress={() => filter.handleOptionPress(opt)}
                >
                  <Text style={[dateSelectStyle.sheetText, isActive && dateSelectStyle.sheetTextActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </Modal>

      {/* CATEGORY MODAL */}
      <Modal visible={categoryModalOpen} transparent animationType="fade">
        <View style={dateSelectStyle.modalRoot}>
          <TouchableOpacity style={dateSelectStyle.backdrop} onPress={() => setCategoryModalOpen(false)} />
          <View style={dateSelectStyle.sheet}>
            <View style={dateSelectStyle.handle} />
            <Text style={dateSelectStyle.sheetTitle}>Filter by category</Text>
            <ScrollView style={{ maxHeight: 320, paddingLeft: 4, paddingRight: 4 }} showsVerticalScrollIndicator={false}>
              {categories.filter(cat => !cat.hidden).map((cat) => {
                const isSelected = pendingCategories.includes(cat.name);
                const catData = getCategoryData(cat.name, categories, colors.textSecondary, colors.backgroundSecondary);
                return (
                  <TouchableOpacity
                    key={cat.name}
                    style={[dateSelectStyle.sheetItem, { marginVertical: 3, paddingVertical: 10 }, isSelected && dateSelectStyle.sheetItemActive]}
                    onPress={() => {
                      setPendingCategories(prev =>
                        prev.includes(cat.name) ? prev.filter(c => c !== cat.name) : [...prev, cat.name]
                      );
                    }}
                  >
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingStart: 10, paddingEnd: 10 }}>
                      <View style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: catData.background, justifyContent: "center", alignItems: "center" }}>
                        <Ionicons name={catData.icon as any} size={16} color={catData.color} />
                      </View>
                      <Text style={[dateSelectStyle.sheetText, { paddingStart: 0, flex: 1 }, isSelected && dateSelectStyle.sheetTextActive]}>
                        {cat.name}
                      </Text>
                      {isSelected && <Ionicons name="checkmark" size={16} color={colors.primary} />}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={() => { setAppliedCategories(pendingCategories); setCategoryModalOpen(false); }}
            >
              <Text style={styles.confirmButtonText}>
                {pendingCategories.length === 0 ? "Show All" : `Apply (${pendingCategories.length})`}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* RANGE SELECTOR */}
      <RangeSelectorModal
        open={filter.modalType !== null}
        mode={filter.modalType}
        onClose={filter.closeModal}
        onSelect={filter.selectRange}
      />
    </AppLayout>
  );
}

const makeStyles = (colors: ColorScheme) => StyleSheet.create({
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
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
    marginBottom: 10,
    marginLeft: 2,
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
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
  },
  txLast: {
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
  },
  txOnly: {
    borderRadius: 14,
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
  filterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  filterPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.backgroundSecondary,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    alignSelf: "flex-start",
  },
  filterPillActive: {
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.primary,
  },
  filterPillText: {
    fontSize: typography.xs,
    fontWeight: typography.semibold,
    color: colors.textPrimary,
  },
  filterPillTextActive: {
    color: colors.primary,
  },
  confirmButton: {
    marginTop: 20,
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  confirmButtonText: {
    color: colors.white,
    fontWeight: typography.semibold,
    fontSize: typography.sm,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingRight: 20,
  },
  searchIconBtn: {
    padding: 4,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginHorizontal: 20,
    marginBottom: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.sm,
    color: colors.textPrimary,
    padding: 0,
  },
});
