import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from "react-native";

import { typography } from "../../constants";
import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { transactionsApi } from "../../api/transactionsApi";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParams } from "../../navigation/types";
import { SafeAreaView } from "react-native-safe-area-context";
import { sanitizeAmount } from "../../util/sanitize";
import { formatDateSG } from "../../util/dateUtils";
import { makeSharedStyles } from "../../constants/sharedStyles";
import { useTheme } from "../../context/ThemeContext";
import { ColorScheme } from "../../constants/theme";
import ScreenHeader from "../../components/common/ScreenHeader";
import { Category } from "../../types/category";
import { categoriesApi } from "../../api/categoriesApi";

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
  const amountRef = useRef<TextInput>(null);
  const [categories, setCategories] = useState<Category[]>([]);

  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const sharedStyles = makeSharedStyles(colors);

  useEffect(() => {
    const loadCategories = async () => {
      setLoading(true);
      try {
        const data = await categoriesApi.getAll();
        setCategories(data);
      } catch (err) {
        console.log("Failed to load categories", err);
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  const currentCategories = categories.filter(
    (c) => c.type === type
  );

  const handleTypeChange = (t: TransactionType) => {
    setType(t);
    const first = categories.find((c) => c.type === t);

    if (first) {
      setCategory(first.name);
    } else {
      setCategory("");
    }
  };

  useEffect(() => {
    if (!categories.length) return;

    const first = categories.find((c) => c.type === type);
    if (first) setCategory(first.name);
  }, [categories]);

  const openDatePicker = () => {
    DateTimePickerAndroid.open({
      value: date,
      mode: "date",
      is24Hour: true,
      onChange: (_, selectedDate) => {
        if (selectedDate) setDate(selectedDate);
      },
    });
  };

  const formattedDate = formatDateSG(date);

  const handleAmount = (text: string) => {
    const cleaned = sanitizeAmount(text);
    setRawAmount(cleaned);
    setAmount(cleaned);
  };

  const handleSave = async () => {
    const parsed = parseFloat(amount);
    if (!amount || isNaN(parsed) || parsed <= 0) return;

    const localDate = new Date(
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
    );
    setLoading(true);
    try {
      await transactionsApi.create({
        amount: parsed,
        title,
        description: note,
        date: localDate,
        category,
        type,
      });
      navigation.goBack();
    } catch (err) {
      console.log("Failed to create transaction", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <ScreenHeader title="Manage Categories" />
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title="Add Transaction" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={ "padding" }
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity style={styles.dateCard} onPress={openDatePicker} activeOpacity={0.8}>
            <Text style={styles.dateLabel}>Date</Text>
            <Text style={styles.dateText}>{formattedDate}</Text>
          </TouchableOpacity>

          <Text style={styles.label}>Transaction Name</Text>
          <TextInput
            value={title}
            onChangeText={(text) => setTitle(text.replace(/\b\w/g, (c) => c.toUpperCase()))}
            placeholder="e.g. Lunch, Salary, Grab ride"
            placeholderTextColor={colors.textMuted}
            style={styles.titleInput}
          />

          <Text style={styles.label}>Amount</Text>
          <Pressable style={styles.amountWrapper} onPress={() => amountRef.current?.focus()}>
            <Text style={styles.dollar}>$</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.amountInput}>
                {amount
                  ? Number(amount).toLocaleString('en-SG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                  : "0.00"}
              </Text>
              <TextInput
                ref={amountRef}
                value={amountRaw}
                onChangeText={handleAmount}
                placeholder="0.00"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                style={styles.hiddenInput}
              />
            </View>
          </Pressable>

          <View style={styles.typeToggle}>
            {TYPES.map((t) => (
              <TouchableOpacity
                key={t}
                onPress={() => handleTypeChange(t)}
                activeOpacity={0.8}
                style={[
                  styles.typeChip,
                  type === t && { backgroundColor: t === "EXPENSE" ? colors.error : colors.success, borderColor: "transparent" },
                ]}
              >
                <Text style={[styles.typeChipText, type === t && { color: colors.white }]}>
                  {t === "EXPENSE" ? "Expense" : "Income"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Category</Text>
          <View style={styles.categories}>
            {currentCategories.map((item) => (
              <TouchableOpacity
                key={item.id}
                onPress={() => setCategory(item.name)}
                activeOpacity={0.8}
                style={[
                  styles.chip,
                  category === item.name && styles.chipActive,
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    category === item.name && styles.chipTextActive,
                  ]}
                >
                  {item.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Note</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="What was this for?"
            placeholderTextColor={colors.textMuted}
            multiline
            style={styles.noteInput}
          />

          <TouchableOpacity activeOpacity={0.8} style={sharedStyles.saveButton} onPress={handleSave}>
            <Text style={sharedStyles.saveText}>Save Transaction</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: ColorScheme) => StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    padding: 20,
  },
  titleInput: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: typography.md,
    color: colors.textPrimary,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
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
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  typeChipText: {
    fontSize: typography.sm,
    fontWeight: typography.medium,
    color: colors.textSecondary,
  },
  amountWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginBottom: 16,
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
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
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
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.border,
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
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 16,
    minHeight: 100,
    textAlignVertical: "top",
    color: colors.textPrimary,
    marginBottom: 30,
  },
  hiddenInput: {
    position: "absolute",
    opacity: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  headerTitle: {
    fontSize: typography.md,
    fontWeight: typography.bold,
    color: colors.textPrimary,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.surface,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 0.5,
    borderColor: colors.border,
  },
});