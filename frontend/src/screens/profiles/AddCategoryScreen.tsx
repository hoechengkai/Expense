import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, Modal, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { categoriesApi } from "../../api/categoriesApi";
import { useTheme } from "../../context/ThemeContext";
import { ColorScheme } from "../../constants/theme";
import { typography } from "../../constants";
import { ICON_OPTIONS, COLOR_OPTIONS } from "../../constants/categoryOptions";
import ScreenHeader from "../../components/common/ScreenHeader";

export default function AddCategoryScreen() {
  const [name, setName] = useState("");
  const [selectedIcon, setSelectedIcon] = useState(ICON_OPTIONS[0]);
  const [selectedColor, setSelectedColor] = useState(COLOR_OPTIONS[0]);
  const [showAllIcons, setShowAllIcons] = useState(false);
  const [selectedType, setSelectedType] = useState<"EXPENSE" | "INCOME">("EXPENSE");

  const { colors, isDark } = useTheme();
  const styles = makeStyles(colors, isDark);
  const navigation = useNavigation<any>();

  const ICONS_PER_ROW = 5;
  const INITIAL_ICON_COUNT = ICONS_PER_ROW * 3 - 1;

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Please enter a category name");
      return;
    }
    await categoriesApi.create({ name: name.trim(), icon: selectedIcon, color: selectedColor, type: selectedType });
    navigation.goBack();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title="New Category" />

      <ScrollView contentContainerStyle={styles.addContainer} showsVerticalScrollIndicator={false}>
        <Text style={styles.fieldLabel}>Name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Category name"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />

        <Text style={styles.fieldLabel}>Type</Text>
        <View style={styles.typeToggle}>
          {(["EXPENSE", "INCOME"] as const).map((t) => (
            <TouchableOpacity
              key={t}
              style={[
                styles.typeChip,
                selectedType === t && {
                  backgroundColor: t === "EXPENSE" ? colors.error : colors.success,
                  borderColor: t === "EXPENSE" ? colors.error : colors.success,
                }
              ]}
              onPress={() => setSelectedType(t)}
            >
              <Text style={[styles.typeChipText, selectedType === t && styles.typeChipTextActive]}>
                {t === "EXPENSE" ? "Expense" : "Income"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.fieldLabel}>Icon</Text>
        <View style={styles.iconGrid}>
          {ICON_OPTIONS.slice(0, INITIAL_ICON_COUNT).map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.iconOption,
                selectedIcon === item && { borderColor: selectedColor, borderWidth: 2 },
              ]}
              onPress={() => setSelectedIcon(item)}
            >
              <Ionicons
                name={item as any}
                size={22}
                color={selectedIcon === item ? selectedColor : colors.textSecondary}
              />
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={styles.iconOptionMore}
            onPress={() => setShowAllIcons(true)}
          >
            <Ionicons name="add" size={22} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* All icons modal */}
        <Modal visible={showAllIcons} transparent animationType="slide">
          <View style={styles.modalRoot}>
            <TouchableOpacity style={styles.backdrop} onPress={() => setShowAllIcons(false)} />
            <View style={styles.allIconsSheet}>
              <View style={styles.handle} />
              <View style={styles.allIconsHeader}>
                <Text style={styles.sheetTitle}>All Icons</Text>
                <TouchableOpacity onPress={() => setShowAllIcons(false)}>
                  <Ionicons name="close" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.iconGrid}>
                  {ICON_OPTIONS.map((item) => (
                    <TouchableOpacity
                      key={item}
                      style={[
                        styles.iconOption,
                        selectedIcon === item && { borderColor: selectedColor, borderWidth: 2 },
                      ]}
                      onPress={() => {
                        setSelectedIcon(item);
                        setShowAllIcons(false);
                      }}
                    >
                      <Ionicons
                        name={item as any}
                        size={22}
                        color={selectedIcon === item ? selectedColor : colors.textSecondary}
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>

        <Text style={styles.fieldLabel}>Color</Text>
        <View style={styles.colorGrid}>
          {COLOR_OPTIONS.map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.colorDot,
                { backgroundColor: item },
                selectedColor === item && styles.colorDotSelected,
              ]}
              onPress={() => setSelectedColor(item)}
            />
          ))}
        </View>

        <View style={styles.previewCard}>
          <View style={[styles.iconWrap, { backgroundColor: `${selectedColor}22` }]}>
            <Ionicons name={selectedIcon as any} size={24} color={selectedColor} />
          </View>
          <Text style={styles.previewName}>{name || "Preview"}</Text>
        </View>

        <TouchableOpacity style={styles.saveBtn} onPress={handleCreate}>
          <Text style={styles.saveBtnText}>Create Category</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: ColorScheme, isDark: boolean) => StyleSheet.create({
  addContainer: {
    paddingHorizontal: 20,
    paddingTop: 12,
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
  iconGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 24,
  },
  iconOption: {
    width: 54,
    height: 54,
    borderRadius: 12,
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  iconOptionMore: {
    width: 54,
    height: 54,
    borderRadius: 12,
    backgroundColor: colors.surface,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: "dashed",
  },
  colorGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 24,
  },
  colorDot: {
    width: 33,
    height: 33,
    borderRadius: 16,
  },
  colorDotSelected: {
    borderWidth: 3,
    borderColor: colors.textPrimary,
  },
  previewCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  previewName: {
    fontSize: typography.md,
    fontWeight: typography.semibold,
    color: colors.textPrimary,
  },
  saveBtn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    minHeight: 50,
    paddingVertical: 14,
    alignItems: "center",
  },
  saveBtnText: {
    color: colors.white,
    fontWeight: typography.bold,
    fontSize: typography.sm,
  },
  modalRoot: { flex: 1, justifyContent: "flex-end" },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  allIconsSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
    maxHeight: "70%",
  },
  handle: {
    width: 40,
    height: 5,
    backgroundColor: colors.border,
    alignSelf: "center",
    borderRadius: 10,
    marginBottom: 16,
  },
  allIconsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: typography.md,
    fontWeight: typography.bold,
    color: colors.textPrimary,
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
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  typeChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  typeChipText: {
    fontSize: typography.xs,
    fontWeight: typography.semibold,
    color: colors.textSecondary,
  },
  typeChipTextActive: {
    color: colors.white,
  },
});
