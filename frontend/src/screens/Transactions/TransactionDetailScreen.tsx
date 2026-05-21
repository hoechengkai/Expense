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

import { colors, typography } from "../../constants";
import { cardShadow } from "../../constants/shadow";

import { Ionicons } from "@expo/vector-icons";
import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { TransactionType } from "../../types/transaction";
import { transactionsApi } from "../../api/transactionsApi";
import { TransactionsStackParams } from "../../navigation/types";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "../../types/categories";
import { sanitizeAmount } from "../../util/sanitize";
import { formatAmount } from "../../util/formatCurrency";
import { formatDateSG } from "../../util/dateUtils";
import { sharedStyles } from "../../constants/sharedStyles";

type Props = NativeStackScreenProps<
  TransactionsStackParams,
  "TransactionDetail"
>;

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

  const [form, setForm] = useState<FormState>({
    title: "",
    amount: "0.00",
    description: "",
    category: "",
    type: "EXPENSE",
    date: new Date(),
  });

  const originalRef = useRef<FormState | null>(null);

  useEffect(() => {
    loadTransaction();
  }, []);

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

  const categories =
    form.type === "EXPENSE" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const formattedDate = formatDateSG(form.date);
  const isExpense = form.type === "EXPENSE";

  const openDatePicker = () => {
    if (!editing) return;
    DateTimePickerAndroid.open({
      value: form.date,
      mode: "date",
      onChange: (_, selectedDate) => {
        if (selectedDate) {
          setForm((prev) => ({ ...prev, date: selectedDate }));
        }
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
      <ScreenHeader title="Transaction Details" />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {menuVisible && (
          <Pressable
            style={[StyleSheet.absoluteFill, { zIndex: 10}]}
            onPress={() => setMenuVisible(false)}
          />
        )}
        {/* ── HERO CARD ── */}
        <View
          style={[
            styles.heroCard,
            { backgroundColor: isExpense ? colors.error : colors.success },
          ]}
        >
          {/* Top row: type pill + menu */}
          <View style={styles.heroTopRow}>
            <View style={styles.typePill}>
              <Text
                style={[
                  styles.typePillText,
                  { color: isExpense ? colors.error : colors.success },
                ]}
              >
                {isExpense ? "Expense" : "Income"}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.menuButton}
              onPress={editing ? handleCancelEdit : () => setMenuVisible(!menuVisible)}
            >
              {editing ? (
                <Ionicons name="close" size={18} color="#fff" />
              ) : (
                <Ionicons name="ellipsis-vertical" size={18} color="#fff" />
              )}
            </TouchableOpacity>

            {menuVisible && (
              <View style={styles.dropdown}>
                <TouchableOpacity onPress={handleEdit}>
                  <Text style={styles.dropdownText}>Edit</Text>
                </TouchableOpacity>
                <View style={styles.dropdownDivider} />
                <TouchableOpacity
                  onPress={() => {
                    setMenuVisible(false);
                    handleDelete();
                  }}
                >
                  <Text style={[styles.dropdownText, { color: colors.error }]}>
                    Delete
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Amount */}
          <Text style={styles.heroAmount}>
            {formatAmount(Number(form.amount || 0), form.type)}
          </Text>

          {/* Title */}
          <Text style={styles.heroTitle}>{form.title || "Untitled"}</Text>

          {/* Date + Category row */}
          <View style={styles.heroMeta}>
            <View style={styles.heroMetaItem}>
              <Ionicons name="calendar-outline" size={13} color="rgba(255,255,255,0.7)" />
              <Text style={styles.heroMetaText}>{formattedDate}</Text>
            </View>
            <Text style={styles.heroMetaDot}>·</Text>
            <View style={styles.heroMetaItem}>
              <Text style={styles.heroMetaText}>{form.category}</Text>
            </View>
          </View>
        </View>

        {/* ── VIEW MODE: Notes ── */}
        {!editing && (
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>Notes</Text>
            <Text style={styles.sectionValue}>
              {form.description || (
                <Text style={styles.emptyText}>No notes added</Text>
              )}
            </Text>
          </View>
        )}

        {/* ── EDIT FORM ── */}
        {editing && (
          <>
            {/* Grouped edit fields */}
            <View style={styles.card}>
              {/* Title */}
              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>Title</Text>
                <TextInput
                  value={form.title}
                  onChangeText={(text) => setForm({ ...form, title: text })}
                  style={styles.fieldInput}
                  placeholder="e.g. Lunch at Maxwell"
                  placeholderTextColor={colors.textMuted}
                />
              </View>
 
              <View style={styles.fieldDivider} />
 
              {/* Amount */}
              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>Amount</Text>
                <View style={styles.amountRow}>
                  <Text style={styles.currencySymbol}>$</Text>
                  <View>
                    <Text style={styles.amountDisplay}>
                      {amountInput || "0.00"}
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
 
              <View style={styles.fieldDivider} />
 
              {/* Date */}
              <TouchableOpacity style={styles.fieldBlock} onPress={openDatePicker}>
                <Text style={styles.fieldLabel}>Date</Text>
                <View style={styles.dateValueRow}>
                  <Text style={styles.fieldValue}>{formattedDate}</Text>
                  <Ionicons
                    name="calendar-outline"
                    size={16}
                    color={colors.textMuted}
                  />
                </View>
              </TouchableOpacity>
 
              <View style={styles.fieldDivider} />
 
              {/* Notes */}
              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>Notes</Text>
                <TextInput
                  value={form.description}
                  onChangeText={(text) =>
                    setForm({ ...form, description: text })
                  }
                  multiline
                  style={styles.notesInput}
                  placeholder="Add a note..."
                  placeholderTextColor={colors.textMuted}
                />
              </View>
            </View>

            {/* Type toggle */}
            <View style={styles.typeToggle}>
              {(["EXPENSE", "INCOME"] as TransactionType[]).map((t) => (
                <TouchableOpacity
                  key={t}
                  onPress={() => {
                    setForm({
                      ...form,
                      type: t,
                      category:
                        t === "EXPENSE"
                          ? EXPENSE_CATEGORIES[0]
                          : INCOME_CATEGORIES[0],
                    });
                  }}
                  style={[
                    styles.typeChip,
                    form.type === t && {
                      backgroundColor:
                        t === "EXPENSE" ? colors.error : colors.success,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.typeChipText,
                      form.type === t && { color: "#fff" },
                    ]}
                  >
                    {t === "EXPENSE" ? "Expense" : "Income"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Category */}
            <View style={styles.card}>
              <Text style={styles.sectionLabel}>Category</Text>
              <View style={styles.categories}>
                {categories.map((item) => (
                  <TouchableOpacity
                    key={item}
                    onPress={() => setForm({ ...form, category: item })}
                    style={[
                      styles.chip,
                      form.category === item && styles.chipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        form.category === item && styles.chipTextActive,
                      ]}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Actions */}
            <TouchableOpacity
              style={[
                sharedStyles.saveButton,
                !isDirty && styles.saveButtonDisabled,
              ]}
              onPress={handleSave}
              disabled={!isDirty}
            >
              <Text style={sharedStyles.saveText}>Save Changes</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={sharedStyles.cancelButton}
              onPress={handleCancelEdit}
            >
              <Text style={sharedStyles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
    backgroundColor: colors.backgroundSecondary,
  },
 
  /* ── Hero card ── */
  heroCard: {
    borderRadius: 24,
    padding: 24,
    marginBottom: 14,
  },
  heroTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  typePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  typePillText: {
    fontSize: typography.xs,
    fontWeight: typography.semibold,
  },
  menuButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(0,0,0,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  dropdown: {
    position: "absolute",
    top: 42,
    right: 0,
    backgroundColor: colors.white,
    borderRadius: 16,
    minWidth: 140,
    paddingVertical: 4,
    zIndex: 30,
    ...cardShadow,
  },
  dropdownDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: 12,
  },
  dropdownText: {
    fontSize: typography.md,
    color: colors.textPrimary,
    paddingHorizontal: 18,
    paddingVertical: 13,
    fontWeight: typography.medium,
  },
  heroAmount: {
    fontSize: 44,
    fontWeight: typography.bold,
    color: "#fff",
    letterSpacing: -1,
    marginBottom: 6,
  },
  heroTitle: {
    fontSize: typography.lg,
    fontWeight: typography.semibold,
    color: "rgba(255,255,255,0.9)",
    marginBottom: 16,
  },
  heroMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  heroMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  heroMetaText: {
    fontSize: typography.sm,
    color: colors.textFaint,
  },
  heroMetaDot: {
    color: colors.textFaint,
    fontSize: typography.md,
  },
 
  /* ── Shared card ── */
  card: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    ...cardShadow,
  },
  sectionLabel: {
    fontSize: typography.xs,
    color: colors.textMuted,
    fontWeight: typography.medium,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 10,
  },
  sectionValue: {
    color: colors.textPrimary,
    lineHeight: 22,
  },
  emptyText: {
    color: colors.textMuted,
    fontStyle: "italic",
  },
 
  /* ── Edit form fields ── */
  fieldBlock: {
    paddingVertical: 14,
  },
  fieldLabel: {
    fontSize: typography.xs,
    color: colors.textMuted,
    fontWeight: typography.medium,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  fieldInput: {
    fontSize: typography.md,
    color: colors.textPrimary,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  fieldValue: {
    fontSize: typography.md,
    color: colors.textPrimary,
  },
  dateValueRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  fieldDivider: {
    height: 1,
    backgroundColor: colors.border,
    opacity: 0.6,
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  currencySymbol: {
    fontSize: typography.md,
    fontWeight: typography.bold,
    color: colors.textMuted,
    marginRight: 4,
  },
  amountDisplay: {
    fontSize: typography.md,
    fontWeight: typography.semibold,
    color: colors.textPrimary,
  },
  notesInput: {
    minHeight: 80,
    textAlignVertical: "top",
    color: colors.textPrimary,
    fontSize: typography.md,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
 
  /* ── Type toggle ── */
  typeToggle: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  typeChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: colors.white,
    ...cardShadow,
  },
  typeChipText: {
    fontSize: typography.sm,
    fontWeight: typography.medium,
    color: colors.textMuted,
  },

  /* ── Category chips ── */
  categories: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.backgroundSecondary,
  },
  chipActive: {
    backgroundColor: colors.primary,
  },
  chipText: {
    fontSize: typography.sm,
    color: colors.textPrimary,
  },
  chipTextActive: {
    color: colors.white,
    fontWeight: typography.medium,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
});