import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";

import { colors, typography} from "../../constants";
import { cardShadow } from "../../constants/shadow";

import { DateTimePickerAndroid} from "@react-native-community/datetimepicker";
import { transactionsApi } from "../../api/transactionsApi";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParams } from "../../navigation/types";
import { SafeAreaView } from "react-native-safe-area-context";
import { sanitizeAmount } from "../../util/sanitize";

// TODO: read categories from backend instead of hardcoding
const EXPENSE_CATEGORIES = ["Food", "Transport", "Shopping", "Entertainment", "Health", "Other"];
const INCOME_CATEGORIES = ["Salary", "Allowance", "Freelance", "Investment", "Other"];
const TYPES = ["EXPENSE", "INCOME"] as const;
type TransactionType = typeof TYPES[number];

type Props = NativeStackScreenProps<RootStackParams, "AddTransaction">;

export default function AddTransactionScreen({ navigation }: Props) {
  const [amount, setAmount] = useState("");
  const [amountRaw, setRawAmount] = useState("");
  const [note, setNote] = useState("");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(new Date());
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState<TransactionType>("EXPENSE");

  const currentCategories = type === "EXPENSE" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleTypeChange = (t: TransactionType) => {
    setType(t);
    setCategory(type === "EXPENSE" ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0]);
  };

  const openDatePicker = () => {
    DateTimePickerAndroid.open({
      value: date,
      mode: "date",
      is24Hour: true,

      onChange: (_, selectedDate) => {
        if (selectedDate) {
          setDate(selectedDate);
        }
      },
    });
  };

  const formattedDate = date.toLocaleDateString("en-SG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const handleAmount = (text: string) => {
    const cleaned = sanitizeAmount(text);
    setRawAmount(cleaned);
    setAmount(cleaned);
  };

  const handleSave = async () => {
    const parsed = parseFloat(amount);
    if (!amount || isNaN(parsed) || parsed <= 0) return;

    const localDate = new Date(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`);
    setLoading(true);
    try {
      await transactionsApi.create({
        amount: parsed,
        title: title,
        description: note,
        date: localDate,
        category: category,
        type: type,
      });
      navigation.goBack();
    } catch (err) {
      console.log("Failed to create transactions", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["bottom"]}>
      <KeyboardAvoidingView
        style={{flex: 1} }
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={60}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Date */}
          <TouchableOpacity
            style={styles.dateCard}
            onPress={openDatePicker}
            activeOpacity={0.8}
          >
            <Text style={styles.dateLabel}>Date</Text>
            <Text style={styles.dateText}>{formattedDate}</Text>
          </TouchableOpacity>
          
          <Text style={styles.label}>Transaction Name</Text>

          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Lunch, Salary, Grab ride"
            placeholderTextColor={colors.textMuted}
            style={styles.titleInput}
          />
          
          <Text style={styles.label}>Amount</Text>

          {/* Amount */}
          <View style={styles.amountWrapper}>
            <Text style={styles.dollar}>$</Text>

            <View>
              {/* display */}
              <Text style={styles.amountInput}>
                {amount || "0.00"}
              </Text>
              <TextInput
                value={amountRaw}
                onChangeText={handleAmount}
                placeholder="0.00"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                style={styles.hiddenInput}
              />
            </View>
          </View>

          {/* Type toggle */}
          <View style={styles.typeToggle}>
            {TYPES.map((t) => (
              <TouchableOpacity
                key={t}
                onPress={() => handleTypeChange(t)}
                activeOpacity={0.8}
                style={[styles.typeChip, type === t && (t === "EXPENSE" ? styles.typeChipExpense : styles.typeChipIncome)]}
              >
                <Text style={[styles.typeChipText, type === t && styles.typeChipTextActive]}>
                  {t === "EXPENSE" ? "Expense" : "Income"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Category */}
          <Text style={styles.label}>Category</Text>

          <View style={styles.categories}>
            {currentCategories.map((item) => (
              <TouchableOpacity
                key={item}
                onPress={() => setCategory(item)}
                activeOpacity={0.8}
                style={[
                  styles.chip,
                  category === item && styles.chipActive,
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    category === item && styles.chipTextActive,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Note */}
          <Text style={styles.label}>Note</Text>

          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="What was this for?"
            placeholderTextColor={colors.textMuted}
            multiline
            style={styles.noteInput}
          />

          {/* Save */}
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.saveButton}
            onPress={handleSave}
          >
            <Text style={styles.saveText}>Save Transaction</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.backgroundSecondary,
    padding: 20,
  },

  titleInput: {
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
    ...cardShadow,
  },

  typeToggle: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 24,
  },
  typeChip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 20,
    alignItems: "center",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    ...cardShadow,
  },
  typeChipExpense: {
    backgroundColor: colors.error,
    borderColor: colors.error,
  },
  typeChipIncome: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  typeChipText: {
    color: colors.textPrimary,
    fontWeight: typography.semibold,
  },
  typeChipTextActive: {
    color: colors.white,
  },

  amountWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginBottom: 16,
    ...cardShadow,
  },

  dollar: {
    fontSize: typography.xxl,
    color: colors.textPrimary,
    marginRight: 4,
  },

  amountInput: {
    flex: 1,
    fontSize: typography.xxl,
    color: colors.textPrimary,
  },

  dateCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    ...cardShadow,
  },

  dateLabel: {
    color: colors.textSecondary,
    fontSize: typography.sm,
    marginBottom: 4,
  },

  dateText: {
    color: colors.textPrimary,
    fontSize: typography.md,
    fontWeight: typography.semibold,
  },

  label: {
    color: colors.textSecondary,
    marginBottom: 12,
    fontSize: typography.sm,
  },

  categories: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 24,
  },

  chip: {
    backgroundColor: colors.white,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.border,
    ...cardShadow,
  },

  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  chipText: {
    color: colors.textPrimary,
  },

  chipTextActive: {
    color: colors.white,
  },

  noteInput: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 16,
    minHeight: 100,
    textAlignVertical: "top",
    color: colors.textPrimary,
    marginBottom: 30,
    ...cardShadow,
  },

  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: 20,
    padding: 18,
    alignItems: "center",
    ...cardShadow,
  },

  saveText: {
    color: colors.white,
    fontWeight: typography.semibold,
    fontSize: typography.md,
  },

  hiddenInput: {
    position: "absolute",
    opacity: 0,
    width: "100%",
    height: "100%",
  },
});