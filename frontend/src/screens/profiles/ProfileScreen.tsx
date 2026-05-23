import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";

import { colors } from "../../constants";
import { cardShadow } from "../../constants/shadow";
import AppLayout from "../../components/common/AppLayout";
import AppHeader from "../../components/common/AppHeader";
import { useAuthStore } from "../../store/authStore";

export default function ProfileScreen() {
  const navigation = useNavigation<any>();
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = async () => {
    logout();
  };

  return (
    <AppLayout>
      <AppHeader title="Profile" />
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Read from user data instead of hardcoding */}
        {/* Header */}
        <View style={styles.card}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>T</Text>
          </View>

          <Text style={styles.name}>Testing</Text>
          <Text style={styles.email}>testing@gmail.com</Text>
        </View>

        {/* Menu */}
        <View style={styles.menu}>
          <MenuItem
            label="Account Settings"
            onPress={() => navigation.navigate("AccountSettings")}
          />

          <MenuItem
            label="Notifications"
            onPress={() => navigation.navigate("Notifications")}
          />

          <MenuItem
            label="Manage Categories"
            onPress={() => navigation.navigate("ManageCategories")}
          />
        </View>

        {/* Implement Logout functionality */}
        {/* Logout */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </AppLayout>
  );
}

function MenuItem({
  label,
  onPress,
}: {
  label: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <Text style={styles.menuText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundSecondary,
  },

  scrollContainer: {
    padding: 20,
  },

  card: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    marginBottom: 20,
    ...cardShadow,
  },

  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  avatarText: {
    color: colors.white,
    fontSize: 28,
    fontWeight: "700",
  },

  name: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
  },

  email: {
    fontSize: 14,
    color: colors.textSecondary,
  },

  menu: {
    marginTop: 10,
  },

  menuItem: {
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 14,
    marginBottom: 10,
    ...cardShadow,
  },

  menuText: {
    color: colors.textPrimary,
    fontSize: 15,
  },

  logoutButton: {
    marginTop: 20,
    backgroundColor: colors.error,
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
  },

  logoutText: {
    color: colors.white,
    fontWeight: "600",
  },
});