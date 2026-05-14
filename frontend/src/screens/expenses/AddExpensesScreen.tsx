import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";

import { colors, typography} from "../../constants";
import { cardShadow } from "../../constants/shadow";

import { DateTimePickerAndroid} from "@react-native-community/datetimepicker";

// TODO: read categories from backend instead of hardcoding
const CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Entertainment",
  "Health",
  "Other",
];

export default function AddExpenseScreen() {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(new Date());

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

  // TODO: Implement save functionality
  const handleSave = () => {
    console.log({
      amount,
      note,
      category,
      date: formattedDate,
    });
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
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
      
      {/* Amount */}
      <TextInput
        value={amount}
        onChangeText={setAmount}
        placeholder="$0.00"
        placeholderTextColor={colors.textMuted}
        keyboardType="numeric"
        style={styles.amountInput}
      />

      {/* Category */}
      <Text style={styles.label}>Category</Text>

      <View style={styles.categories}>
        {CATEGORIES.map((item) => (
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
        <Text style={styles.saveText}>Save Expense</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: colors.backgroundSecondary,
    padding: 20,
  },

  amountInput: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 20,

    fontSize: typography.xxl,
    fontWeight: "normal",

    color: colors.textPrimary,
    marginBottom: 16,
    ...cardShadow,
  },

  dateCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 24,
    ...cardShadow,
  },

  dateLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    marginBottom: 4,
  },

  dateText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: "600",
  },

  label: {
    color: colors.textSecondary,
    marginBottom: 12,
    fontSize: 14,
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
    fontWeight: "600",
    fontSize: 16,
  },
});