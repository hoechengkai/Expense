import { useCallback, useRef, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Alert, ActivityIndicator } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { categoriesApi } from "../../api/categoriesApi";
import { Category } from "../../types/category";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { ColorScheme } from "../../constants/theme";
import { typography } from "../../constants";
import ScreenHeader from "../../components/common/ScreenHeader";

export default function ManageCategoriesScreen() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSpinner, setShowSpinner] = useState(false);
  const hasLoadedOnce = useRef(false);
  const spinnerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  const { colors, isDark } = useTheme();
  const styles = makeStyles(colors, isDark);
  const navigation = useNavigation<any>();

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const load = async () => {
    spinnerTimerRef.current = setTimeout(() => setShowSpinner(true), 300);
    try {
      const data = await categoriesApi.getAll();
      setCategories(data);
    } finally {
      clearTimeout(spinnerTimerRef.current!);
      spinnerTimerRef.current = null;
      setShowSpinner(false);
      hasLoadedOnce.current = true;
    }
  };

  const handleDelete = (id: string, categoryName: string) => {
    Alert.alert("Delete Category", `Delete "${categoryName}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await categoriesApi.remove(id);
          load();
        },
      },
    ]);
  };

  const handleToggleHidden = async (id: string, currentHidden: boolean, categoryName: string) => {
    await categoriesApi.toggleHidden(id, !currentHidden);
    load();
    if (!currentHidden) {
      Alert.alert(
        "Category Hidden",
        `"${categoryName}" will no longer appear in your transactions list.`
      );
    }
  };

  if (!hasLoadedOnce.current) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <ScreenHeader title="Manage Categories" />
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
      <ScreenHeader title="Manage Categories" />

      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>No custom categories yet</Text>
        }
        ListFooterComponent={
          <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate("AddCategory")}>
            <Ionicons name="add" size={18} color={colors.white} />
            <Text style={styles.addBtnText}>Add Category</Text>
          </TouchableOpacity>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={[styles.iconWrap, { backgroundColor: `${item.color}22` }]}>
              <Ionicons name={item.icon as any} size={20} color={item.color} />
            </View>
            <Text style={[styles.rowName, item.hidden && styles.rowNameHidden]}>
              {item.name}
            </Text>
            <TouchableOpacity onPress={() => handleToggleHidden(item.id, !!item.hidden, item.name)}>
              <Ionicons
                name={item.hidden ? "eye-off-outline" : "eye-outline"}
                size={18}
                color={item.hidden ? colors.textMuted : colors.textSecondary}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleDelete(item.id, item.name)}>
              <Ionicons name="trash-outline" size={18} color={colors.error} />
            </TouchableOpacity>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const makeStyles = (colors: ColorScheme, isDark: boolean) => StyleSheet.create({
  list: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 40,
  },
  empty: {
    textAlign: "center",
    color: colors.textMuted,
    marginTop: 40,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  rowName: {
    flex: 1,
    fontSize: typography.sm,
    fontWeight: typography.semibold,
    color: colors.textPrimary,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 12,
    minHeight: 50,
    paddingVertical: 14,
    marginTop: 10,
  },
  addBtnText: {
    color: colors.white,
    fontWeight: typography.semibold,
  },
  rowNameHidden: {
    color: colors.textMuted,
  },
});
