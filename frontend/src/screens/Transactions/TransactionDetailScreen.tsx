import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  Pressable,
} from "react-native";

import AppLayout from "../../components/common/AppLayout";
import ScreenHeader from "../../components/common/ScreenHeader";
import { typography } from "../../constants";
import { Ionicons } from "@expo/vector-icons";
import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { TransactionType } from "../../types/transaction";
import { transactionsApi } from "../../api/transactionsApi";
import { TransactionsStackParams } from "../../navigation/types";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { sanitizeAmount } from "../../util/sanitize";
import { formatAmount } from "../../util/formatCurrency";
import { formatDateSG } from "../../util/dateUtils";
import { makeSharedStyles } from "../../constants/sharedStyles";
import { useTheme } from "../../context/ThemeContext";
import { ColorScheme } from "../../constants/theme";
import { categoriesApi } from "../../api/categoriesApi";
import { Category } from "../../types/category";

type Props = NativeStackScreenProps<TransactionsStackParams, "TransactionDetail">;

type FormState = {
  title: string;
  amount: string;
  description: string;
  category: string;
  type: TransactionType;
  date: Date;
};

export default function TransactionDetailScreen({ route, navigation }: Props) {
  const { transactionId } = route.params;
  const [editing, setEditing] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [amountInput, setAmountInput] = useState("");
  const [rawAmount, setRawAmount] = useState("");
  const [allCategories, setAllCategories] = useState<Category[]>([]);

  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const sharedStyles = makeSharedStyles(colors);

  useEffect(() => { 
    loadTransaction();
    loadCategories();
  }, []);

  const loadCategories = async () => {
    const data = await categoriesApi.getAll();
    setAllCategories(data);
  };

  const [form, setForm] = useState<FormState>({
    title: "",
    amount: "0.00",
    description: "",
    category: "",
    type: "EXPENSE",
    date: new Date(),
  });

  const originalRef = useRef<FormState | null>(null);

  useEffect(() => { loadTransaction(); }, []);

  const isDirty =
    originalRef.current &&
    (amountInput !== originalRef.current.amount ||
      form.title !== originalRef.current.title ||
      form.description !== originalRef.current.description ||
      form.category !== originalRef.current.category ||
      form.type !== originalRef.current.type ||
      form.date.getTime() !== originalRef.current.date.getTime());

  const handleRawChange = (text: string) => {
    const cleaned = sanitizeAmount(text);
    setRawAmount(cleaned);
    setAmountInput(cleaned);
  };

  const loadTransaction = async () => {
    const data = await transactionsApi.getById(transactionId);
    const mapped = {
      amount: String(data.amount),
      title: data.title,
      description: data.description,
      category: data.category,
      type: data.type,
      date: new Date(data.date),
    };
    setAmountInput(mapped.amount);
    setRawAmount(mapped.amount);
    setForm(mapped);
    originalRef.current = mapped;
  };

  const categories = allCategories
    .filter(c => c.type === form.type)
    .map(c => c.name);
  const formattedDate = formatDateSG(form.date);
  const isExpense = form.type === "EXPENSE";
  const accentColor = isExpense ? colors.error : colors.success;

  const openDatePicker = () => {
    if (!editing) return;
    DateTimePickerAndroid.open({
      value: form.date,
      mode: "date",
      onChange: (_, selectedDate) => {
        if (selectedDate) setForm((prev) => ({ ...prev, date: selectedDate }));
      },
    });
  };

  const handleEdit = () => {
    originalRef.current = { ...form, amount: amountInput };
    setEditing(true);
    setMenuVisible(false);
  };

  const handleCancelEdit = () => {
    if (originalRef.current) {
      setForm(originalRef.current);
      setAmountInput(originalRef.current.amount);
      setRawAmount(originalRef.current.amount);
    }
    setEditing(false);
  };

  const handleSave = async () => {
    await transactionsApi.update(transactionId, {
      ...form,
      amount: Number(amountInput) || 0,
    });
    setForm((prev) => ({ ...prev, amount: amountInput }));
    setEditing(false);
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Transaction",
      "Are you sure you want to delete this transaction?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await transactionsApi.remove(transactionId);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <AppLayout>
      <ScreenHeader
        title={editing ? "Edit Transaction" : "Transaction"}
        right={
          editing ? (
            <TouchableOpacity style={styles.headerBtn} onPress={handleCancelEdit}>
              <Ionicons name="close" size={18} color={colors.error} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.headerBtn} onPress={() => setMenuVisible(!menuVisible)}>
              <Ionicons name="ellipsis-vertical" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          )
        }
      />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {menuVisible && (
          <Pressable
            style={[StyleSheet.absoluteFill, { zIndex: 10 }]}
            onPress={() => setMenuVisible(false)}
          />
        )}

        {/* ── VIEW MODE ── */}
        {!editing && (
          <>
            {/* Typographic hero */}
            <View style={styles.hero}>
              <View style={styles.typePill}>
                <View style={[styles.typeDot, { backgroundColor: accentColor }]} />
                <Text style={styles.typePillText}>{isExpense ? "Expense" : "Income"}</Text>
              </View>

              <Text style={[styles.heroAmount, { color: accentColor }]}>
                {formatAmount(Number(form.amount || 0), form.type)}
              </Text>
              <Text style={styles.heroTitle}>{form.title || "Untitled"}</Text>
              <Text style={styles.heroSub}>{formattedDate} · {form.category}</Text>

              {menuVisible && (
                <View style={styles.dropdown}>
                  <TouchableOpacity onPress={handleEdit} style={styles.dropdownItem}>
                    <Ionicons name="pencil-outline" size={15} color={colors.textPrimary} />
                    <Text style={styles.dropdownText}>Edit</Text>
                  </TouchableOpacity>
                  <View style={styles.dropdownDivider} />
                  <TouchableOpacity
                    onPress={() => { setMenuVisible(false); handleDelete(); }}
                    style={styles.dropdownItem}
                  >
                    <Ionicons name="trash-outline" size={15} color={colors.error} />
                    <Text style={[styles.dropdownText, { color: colors.error }]}>Delete</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Info rows */}
            <View style={styles.card}>
              <View style={styles.trow}>
                <Text style={styles.trowLabel}>Type</Text>
                <Text style={[styles.trowValue, { color: accentColor, fontWeight: typography.semibold }]}>
                  {isExpense ? "Expense" : "Income"}
                </Text>
              </View>
              <View style={styles.rowDivider} />
              <View style={styles.trow}>
                <Text style={styles.trowLabel}>Category</Text>
                <Text style={styles.trowValue}>{form.category}</Text>
              </View>
              <View style={styles.rowDivider} />
              <View style={styles.trow}>
                <Text style={styles.trowLabel}>Date</Text>
                <Text style={styles.trowValue}>{formattedDate}</Text>
              </View>
              <View style={styles.rowDivider} />
              <View style={styles.trow}>
                <Text style={styles.trowLabel}>Amount</Text>
                <Text style={[styles.trowValue, { color: accentColor, fontWeight: typography.bold }]}>
                  {formatAmount(Number(form.amount || 0), form.type)}
                </Text>
              </View>
              {!!form.description && (
                <>
                  <View style={styles.rowDivider} />
                  <View style={[styles.trow, { alignItems: "flex-start" }]}>
                    <Text style={styles.trowLabel}>Notes</Text>
                    <Text style={[styles.trowValue, { flex: 1, color: colors.textSecondary, lineHeight: 20 }]}>
                      {form.description}
                    </Text>
                  </View>
                </>
              )}
            </View>

            <TouchableOpacity style={styles.editBtn} onPress={handleEdit} activeOpacity={0.85}>
              <Ionicons name="pencil-outline" size={15} color="#fff" />
              <Text style={styles.editBtnText}>Edit Transaction</Text>
            </TouchableOpacity>
          </>
        )}

        {/* ── EDIT MODE ── */}
        {editing && (
          <>
            {/* Type toggle */}
            <View style={styles.typeToggle}>
              {(["EXPENSE", "INCOME"] as TransactionType[]).map((t) => (
                <TouchableOpacity
                  key={t}
                  onPress={() => {
                    const filtered = allCategories.filter(c => c.type === t).map(c => c.name);
                    setForm({
                      ...form,
                      type: t,
                      category: filtered[0] ?? "",
                    });
                  }}
                  activeOpacity={0.8}
                  style={[
                    styles.typeChip,
                    form.type === t && {
                      backgroundColor: t === "EXPENSE" ? colors.error : colors.success,
                      borderColor: "transparent",
                    },
                  ]}
                >
                  <Text style={[
                    styles.typeChipText,
                    form.type === t && { color: colors.white },
                  ]}>
                    {t === "EXPENSE" ? "Expense" : "Income"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Table-style edit fields */}
            <View style={styles.card}>
              <View style={styles.trow}>
                <Text style={styles.trowLabel}>Amount</Text>
                <View style={styles.amountRow}>
                  <Text style={[styles.trowValue, { color: accentColor, fontWeight: typography.bold, fontSize: typography.lg }]}>
                    $
                  </Text>
                  <View>
                    <Text style={[styles.trowValue, { color: accentColor, fontWeight: typography.bold, fontSize: typography.lg }]}>
                      {amountInput
                      ? Number(amountInput).toLocaleString('en-SG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                      : "0.00"}
                    </Text>
                    <TextInput
                      value={rawAmount}
                      onChangeText={handleRawChange}
                      keyboardType="numeric"
                      style={sharedStyles.hiddenInput}
                    />
                  </View>
                </View>
              </View>

              <View style={styles.rowDivider} />

              <View style={styles.trow}>
                <Text style={styles.trowLabel}>Title</Text>
                <TextInput
                  value={form.title}
                  onChangeText={(text) => setForm({ ...form, title: text })}
                  style={styles.trowInput}
                  placeholder="e.g. Lunch at Maxwell"
                  placeholderTextColor={colors.textMuted}
                  textAlign="right"
                />
              </View>

              <View style={styles.rowDivider} />

              <TouchableOpacity style={styles.trow} onPress={openDatePicker}>
                <Text style={styles.trowLabel}>Date</Text>
                <View style={styles.dateRow}>
                  <Text style={styles.trowValue}>{formattedDate}</Text>
                  <Ionicons name="calendar-outline" size={14} color={colors.textMuted} style={{ marginLeft: 6 }} />
                </View>
              </TouchableOpacity>

              <View style={styles.rowDivider} />

              <View style={[styles.trow, { alignItems: "flex-start" }]}>
                <Text style={[styles.trowLabel, { paddingTop: 2 }]}>Notes</Text>
                <TextInput
                  value={form.description}
                  onChangeText={(text) => setForm({ ...form, description: text })}
                  multiline
                  style={styles.notesInput}
                  placeholder="Add a note..."
                  placeholderTextColor={colors.textMuted}
                  textAlign="right"
                />
              </View>
            </View>

            {/* Category */}
            <View style={styles.card}>
              <Text style={styles.miniLabel}>Category</Text>
              <View style={styles.categories}>
                {categories.map((item) => (
                  <TouchableOpacity
                    key={item}
                    onPress={() => setForm({ ...form, category: item })}
                    activeOpacity={0.8}
                    style={[styles.chip, form.category === item && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, form.category === item && styles.chipTextActive]}>
                      {item}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity
              style={[sharedStyles.saveButton, !isDirty && { opacity: 0.4 }]}
              onPress={handleSave}
              disabled={!isDirty}
              activeOpacity={0.85}
            >
              <Text style={sharedStyles.saveText}>Save Changes</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </AppLayout>
  );
}

const makeStyles = (colors: ColorScheme) => StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 48,
    backgroundColor: colors.background,
  },

  headerBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0.5,
    borderColor: colors.border,
  },

  // ── Typographic hero ──
  hero: {
    paddingVertical: 24,
    paddingHorizontal: 2,
    marginBottom: 12,
  },
  typePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
  },
  typeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  typePillText: {
    fontSize: typography.xs,
    fontWeight: typography.medium,
    color: colors.textSecondary,
  },
  heroAmount: {
    fontSize: 44,
    fontWeight: typography.bold,
    letterSpacing: -2,
    lineHeight: 48,
    marginBottom: 6,
  },
  heroTitle: {
    fontSize: typography.md,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  heroSub: {
    fontSize: typography.sm,
    color: colors.textMuted,
  },

  // ── Dropdown ──
  dropdown: {
    position: "absolute",
    top: 0,
    right: 0,
    backgroundColor: colors.surfaceRaised,
    borderRadius: 16,
    minWidth: 150,
    zIndex: 30,
    borderWidth: 0.5,
    borderColor: colors.border,
    overflow: "hidden",
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  dropdownText: {
    fontSize: typography.sm,
    color: colors.textPrimary,
    fontWeight: typography.medium,
  },
  dropdownDivider: {
    height: 0.5,
    backgroundColor: colors.border,
  },

  // ── Table rows ──
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    marginBottom: 10,
    borderWidth: 0.5,
    borderColor: colors.border,
    overflow: "hidden",
  },
  trow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowDivider: {
    height: 0.5,
    backgroundColor: colors.border,
    marginHorizontal: 16,
  },
  trowLabel: {
    fontSize: typography.sm,
    color: colors.textSecondary,
    width: 80,
  },
  trowValue: {
    fontSize: typography.sm,
    color: colors.textPrimary,
    fontWeight: typography.medium,
  },
  trowInput: {
    flex: 1,
    fontSize: typography.sm,
    color: colors.textPrimary,
    textAlign: "right",
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  notesInput: {
    flex: 1,
    fontSize: typography.sm,
    color: colors.textPrimary,
    textAlign: "right",
    minHeight: 60,
    textAlignVertical: "top",
  },
  miniLabel: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: typography.semibold,
    textTransform: "uppercase",
    letterSpacing: 0.7,
    paddingHorizontal: 16,
    paddingTop: 14,
    marginBottom: 10,
  },

  // ── Type toggle ──
  typeToggle: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  typeChip: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  typeChipText: {
    fontSize: typography.sm,
    fontWeight: typography.semibold,
    color: colors.textMuted,
  },

  // ── Categories ──
  categories: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: colors.backgroundSecondary,
  },
  chipActive: {
    backgroundColor: colors.primary,
  },
  chipText: {
    fontSize: typography.xs,
    color: colors.textSecondary,
    fontWeight: typography.medium,
  },
  chipTextActive: {
    color: colors.white,
    fontWeight: typography.semibold,
  },

  // ── Buttons ──
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 15,
    marginTop: 4,
  },
  editBtnText: {
    color: colors.white,
    fontSize: typography.sm,
    fontWeight: typography.semibold,
  },
});
