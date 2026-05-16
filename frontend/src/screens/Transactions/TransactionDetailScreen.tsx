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
// TODO: remove after categories api is done
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "../../types/categories";
import { sanitizeAmount } from "../../util/sanitize";
import { formatAmount } from "../../util/formatCurrency";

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
    (
      amountInput !== originalRef.current.amount ||
      form.description !== originalRef.current.description ||
      form.category !== originalRef.current.category ||
      form.type !== originalRef.current.type ||
      form.date.getTime() !== originalRef.current.date.getTime()
    );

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
    setAmountInput(mapped.amount)
    setRawAmount(mapped.amount)
    setForm(mapped);
    originalRef.current = mapped;
  };

  // TODO: remove after categories api is done
  const categories =
    form.type === "EXPENSE" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const formattedDate = form.date.toLocaleDateString("en-SG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const openDatePicker = () => {
    if (!editing) return;

    DateTimePickerAndroid.open({
      value: form.date,
      mode: "date",
      onChange: (_, selectedDate) => {
        if (selectedDate) {
          setForm(prev => ({
            ...prev,
            date: selectedDate,
          }));
        }
      },
    });
  };

  const handleEdit = () => {
    originalRef.current = { ...form };
    setEditing(true);
    setMenuVisible(false);
  };

  const handleCancelEdit = () => {
    if (originalRef.current) {
      setForm(originalRef.current);
    }
    setEditing(false);
  };

  const handleSave = async () => {
    await transactionsApi.update(transactionId, {
      ...form,
      amount: Number(amountInput) || 0,
    });

    setForm(prev => ({
      ...prev,
      amount: amountInput,
    }));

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

      {/* tap outside closes menu */}
      {menuVisible && (
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => setMenuVisible(false)}
        />
      )}

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* SUMMARY CARD */}
        <View style={styles.card}>
          {/* 3 dot menu */}
          <TouchableOpacity
            style={styles.menuButton}
            onPress={() => setMenuVisible(!menuVisible)}
          >
            <Ionicons
              name="ellipsis-vertical"
              size={20}
              color={colors.textMuted}
            />
          </TouchableOpacity>

          {menuVisible && (
            <View style={styles.dropdown}>
              <TouchableOpacity onPress={handleEdit}>
                <Text style={styles.dropdownText}>Edit</Text>
              </TouchableOpacity>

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

          {/* category + dot */}
          <View style={styles.row}>
            <View
              style={[
                styles.categoryDot,
                {
                  backgroundColor:
                    form.type === "EXPENSE" ? colors.error : colors.success,
                },
              ]}
            />
            <Text style={styles.category}>{form.category}</Text>
          </View>

          {/* amount */}
          {editing ? (
            <View style={styles.amountRow}>
              <Text style={styles.currencySymbol}>$</Text>

              <View>
                {/* display */}
                <Text style={styles.amountInput}>
                  {amountInput || "0.00"}
                </Text>

                {/* real input */}
                <TextInput
                  value={rawAmount}
                  onChangeText={handleRawChange}
                  keyboardType="numeric"
                  style={styles.hiddenInput}
                />
              </View>
            </View>
          ) : (
            <Text style={styles.amount}>
              {formatAmount(Number(form.amount || 0), form.type)}
            </Text>
          )}

          {/* date */}
          <TouchableOpacity onPress={openDatePicker}>
            <Text style={styles.date}>{formattedDate}</Text>
          </TouchableOpacity>
        </View>

        {/* TYPE */}
        {editing && (
          <View style={styles.typeToggle}>
            {(["EXPENSE", "INCOME"] as TransactionType[]).map((t) => (
              <TouchableOpacity
                key={t}
                onPress={() => {
                  const newType = t;
                  setForm({
                    ...form,
                    type: newType,
                    category:
                      newType === "EXPENSE"
                        ? EXPENSE_CATEGORIES[0]
                        : INCOME_CATEGORIES[0],
                  });
                }}
                style={[
                  styles.typeChip,
                  form.type === t &&
                    (t === "EXPENSE"
                      ? styles.expenseChip
                      : styles.incomeChip),
                ]}
              >
                <Text
                  style={[
                    styles.typeChipText,
                    form.type === t && styles.typeChipTextActive,
                  ]}
                >
                  {t === "EXPENSE" ? "Expense" : "Income"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* CATEGORY */}
        {editing && (
          <View style={styles.section}>
            <Text style={styles.label}>Category</Text>

            <View style={styles.categories}>
              {categories.map((item) => (
                <TouchableOpacity
                  key={item}
                  onPress={() =>
                    setForm({
                      ...form,
                      category: item,
                    })
                  }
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
        )}

        {/* NOTES */}
        <View style={styles.section}>
          <Text style={styles.label}>Notes</Text>

          {editing ? (
            <TextInput
              value={form.description}
              onChangeText={(text) =>
                setForm({
                  ...form,
                  description: text,
                })
              }
              multiline
              style={styles.notesInput}
            />
          ) : (
            <Text style={styles.value}>{form.description}</Text>
          )}
        </View>

        {/* ACTIONS */}
        {editing && (
          <>
            <TouchableOpacity
              style={[
                styles.saveButton,
                !isDirty && styles.saveButtonDisabled,
              ]}
              onPress={handleSave}
              disabled={!isDirty}
            >
              <Text style={styles.saveText}>Save Changes</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleCancelEdit}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: colors.backgroundSecondary,
  },

  saveButtonDisabled: {
    backgroundColor: colors.primary,
    opacity: 0.6,
  },

  card: {
    position: "relative",
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    ...cardShadow,
  },

  menuButton: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 20,
  },

  dropdown: {
    position: "absolute",
    top: 44,
    right: 16,
    backgroundColor: colors.white,
    borderRadius: 16,
    minWidth: 140,
    paddingVertical: 4,
    zIndex: 30,
    ...cardShadow,
  },

  dropdownText: {
    fontSize: typography.md,
    color: colors.textPrimary,
    paddingHorizontal: 18,
    paddingVertical: 14,
    fontWeight: typography.medium,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  categoryDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },

  category: {
    color: colors.textSecondary,
  },

  amount: {
    fontSize: typography.xxxxl,
    fontWeight: typography.bold,
    color: colors.textPrimary,
  },

  amountInput: {
    fontSize: typography.xxxxl,
    fontWeight: typography.bold,
    color: colors.textPrimary,
  },

  date: {
    color: colors.textMuted,
    marginTop: 6,
  },

  typeToggle: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },

  typeChip: {
    flex: 1,
    padding: 12,
    borderRadius: 20,
    alignItems: "center",
    backgroundColor: colors.white,
    ...cardShadow,
  },

  expenseChip: {
    backgroundColor: colors.error,
  },

  incomeChip: {
    backgroundColor: colors.success,
  },

  typeChipText: {
    color: colors.textPrimary,
  },

  typeChipTextActive: {
    color: colors.white,
  },

  section: {
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 16,
    marginBottom: 14,
    ...cardShadow,
  },

  label: {
    fontSize: typography.xs,
    color: colors.textMuted,
    marginBottom: 8,
  },

  value: {
    color: colors.textPrimary,
  },

  notesInput: {
    minHeight: 90,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 14,
    padding: 14,
    textAlignVertical: "top",
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.border,
  },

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
    color: colors.textPrimary,
  },

  chipTextActive: {
    color: colors.white,
  },

  saveButton: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    ...cardShadow,
  },

  saveText: {
    color: colors.white,
    fontWeight: typography.semibold,
  },

  cancelButton: {
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
    borderWidth: 1,
    borderColor: colors.border,
    ...cardShadow,
  },

  cancelText: {
    color: colors.textPrimary,
    fontWeight: typography.semibold,
  },

  amountRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  currencySymbol: {
    fontSize: typography.xxxxl,
    fontWeight: typography.bold,
    marginRight: 4,
  },

  hiddenInput: {
    position: "absolute",
    opacity: 0,
    width: "100%",
    height: "100%",
  },
});