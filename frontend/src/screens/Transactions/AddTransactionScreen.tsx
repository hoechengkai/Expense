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
import { useTheme } from "../../context/ThemeContext";
import { ColorScheme } from "../../constants/theme";
import ScreenHeader from "../../components/common/ScreenHeader";
import { Category } from "../../types/category";
import { categoriesApi } from "../../api/categoriesApi";
import { Ionicons } from "@expo/vector-icons";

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
  const [showSpinner, setShowSpinner] = useState(false);
  const hasLoadedOnce = useRef(false);
  const spinnerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [type, setType] = useState<TransactionType>("EXPENSE");
  const amountRef = useRef<TextInput>(null);
  const [categories, setCategories] = useState<Category[]>([]);

  const { colors } = useTheme();
  const styles = makeStyles(colors);

  useEffect(() => { 
    const loadCategories = async () => {
      spinnerTimerRef.current = setTimeout(() => setShowSpinner(true), 300);
      try {
        const data = await categoriesApi.getAll();
        setCategories(data);
      } catch (err) {
        console.log("Failed to load categories", err);
      } finally {
        clearTimeout(spinnerTimerRef.current!);
        spinnerTimerRef.current = null;
        setShowSpinner(false);
        hasLoadedOnce.current = true;
      }
    };

    loadCategories();
  }, []);

  const currentCategories = categories.filter((c) => c.type === type);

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
    try {
      await transactionsApi.create({ amount: parsed, title, description: note, date: localDate, category, type });
      navigation.goBack();
    } catch (err) {
      console.log("Failed to create transaction", err);
    }
  };

  if (!hasLoadedOnce.current) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <ScreenHeader title="Add Transaction" />
        {showSpinner && (
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        )}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title="Add Transaction" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Date */}
          <Text style={styles.fieldLabel}>Date</Text>
          <TouchableOpacity style={styles.dateCard} onPress={openDatePicker} activeOpacity={0.8}>
            <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.dateText}>{formattedDate}</Text>
          </TouchableOpacity>

          {/* Transaction Name */}
          <Text style={styles.fieldLabel}>Name</Text>
          <TextInput
            value={title}
            onChangeText={(text) => setTitle(text.replace(/\b\w/g, (c) => c.toUpperCase()))}
            placeholder="e.g. Lunch, Salary, Grab ride"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />

          {/* Type */}
          <Text style={styles.fieldLabel}>Type</Text>
          <View style={styles.typeToggle}>
            {TYPES.map((t) => (
              <TouchableOpacity
                key={t}
                onPress={() => handleTypeChange(t)}
                activeOpacity={0.8}
                style={[
                  styles.typeChip,
                  type === t && {
                    backgroundColor: t === "EXPENSE" ? colors.error : colors.success,
                    borderColor: t === "EXPENSE" ? colors.error : colors.success,
                  },
                ]}
              >
                <Text style={[styles.typeChipText, type === t && styles.typeChipTextActive]}>
                  {t === "EXPENSE" ? "Expense" : "Income"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Amount */}
          <Text style={styles.fieldLabel}>Amount</Text>
          <Pressable style={styles.amountWrapper} onPress={() => amountRef.current?.focus()}>
            <Text style={styles.dollar}>$</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.amountDisplay}>
                {amount
                  ? Number(amount).toLocaleString("en-SG", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })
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

          {/* Category */}
          <Text style={styles.fieldLabel}>Category</Text>
          <View style={styles.categories}>
            {currentCategories.map((item) => (
              <TouchableOpacity
                key={item.id}
                onPress={() => setCategory(item.name)}
                activeOpacity={0.8}
                style={[styles.chip, category === item.name && styles.chipActive]}
              >
                <Text style={[styles.chipText, category === item.name && styles.chipTextActive]}>
                  {item.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Note */}
          <Text style={styles.fieldLabel}>Note</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="What was this for?"
            placeholderTextColor={colors.textMuted}
            multiline
            style={styles.noteInput}
          />

          <TouchableOpacity activeOpacity={0.8} style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>Save Transaction</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: ColorScheme) =>
  StyleSheet.create({
    container: {
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 48,
    },
    fieldLabel: {
      fontSize: typography.xs,
      color: colors.textSecondary,
      fontWeight: typography.semibold,
      textTransform: "uppercase",
      letterSpacing: 0.7,
      marginBottom: 12,
    },
    dateCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      backgroundColor: colors.surface,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      marginBottom: 24,
      borderWidth: 1,
      borderColor: colors.border,
    },
    dateText: {
      color: colors.textPrimary,
      fontSize: typography.sm,
      fontWeight: typography.semibold,
    },
    input: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      color: colors.textPrimary,
      marginBottom: 24,
      fontSize: typography.sm,
      borderWidth: 1,
      borderColor: colors.border,
    },
    typeToggle: {
      flexDirection: "row",
      gap: 8,
      marginBottom: 24,
    },
    typeChip: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 12,
      alignItems: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    typeChipText: {
      fontSize: typography.xs,
      fontWeight: typography.semibold,
      color: colors.textSecondary,
    },
    typeChipTextActive: {
      color: colors.white,
    },
    amountWrapper: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surface,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      marginBottom: 24,
      borderWidth: 0.5,
      borderColor: colors.border,
    },
    dollar: {
      fontSize: typography.xl,
      color: colors.textPrimary,
      marginRight: 4,
    },
    amountDisplay: {
      fontSize: typography.xl,
      color: colors.textPrimary,
    },
    hiddenInput: {
      position: "absolute",
      opacity: 0,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
    },
    categories: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginBottom: 24,
    },
    chip: {
      backgroundColor: colors.surface,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderWidth: 0.5,
      borderColor: colors.border,
    },
    chipActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    chipText: {
      fontSize: typography.xs,
      fontWeight: typography.semibold,
      color: colors.textSecondary,
    },
    chipTextActive: {
      color: colors.white,
    },
    noteInput: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      minHeight: 90,
      textAlignVertical: "top",
      color: colors.textPrimary,
      marginBottom: 24,
      fontSize: typography.sm,
      borderWidth: 1,
      borderColor: colors.border,
    },
    saveBtn: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      minHeight: 52,
      paddingVertical: 14,
      alignItems: "center",
    },
    saveBtnText: {
      color: colors.white,
      fontWeight: typography.bold,
      fontSize: typography.sm,
    },
  });
