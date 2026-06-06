import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAuthStore } from "../../store/authStore";
import AppLayout from "../../components/common/AppLayout";
import AppHeader from "../../components/common/AppHeader";
import { typography } from "../../constants";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { ColorScheme } from "../../constants/theme";

type StylesProp = ReturnType<typeof makeStyles>;

type MenuItemProps = {
  label: string;
  icon: string;
  onPress?: () => void;
  danger?: boolean;
  showChevron?: boolean;
  styles: StylesProp;
  colors: ColorScheme;
};

function MenuItem({ label, icon, onPress, danger, showChevron = true, styles, colors }: MenuItemProps) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <View style={styles.menuLeft}>
        <View style={[styles.iconWrap, danger && styles.iconWrapDanger]}>
          <Ionicons
            name={icon as any}
            size={18}
            color={danger ? colors.error : colors.textSecondary}
          />
        </View>
        <Text style={[styles.menuText, danger && styles.menuTextDanger]}>
          {label}
        </Text>
      </View>
      {showChevron && (
        <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
      )}
    </TouchableOpacity>
  );
}

type MenuSectionProps = {
  title: string;
  children: React.ReactNode;
  styles: StylesProp;
};

function MenuSection({ title, children, styles }: MenuSectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>{title}</Text>
      <View style={styles.sectionCard}>
        {children}
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const navigation = useNavigation<any>();
  const logout = useAuthStore((state) => state.logout);
  const session = useAuthStore((state) => state.session);
  const { colors, isDark, toggleTheme } = useTheme();
  const styles = makeStyles(colors, isDark);

  const name = session?.user?.user_metadata?.name ?? "User";
  const email = session?.user?.email ?? "";
  const initials = name
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <AppLayout>
      <AppHeader title="Profile" />
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.email}>{email}</Text>
        </View>

        {/* Account Section */}
        <MenuSection title="Account" styles={styles}>
          <MenuItem
            label="Account Settings"
            icon="settings-outline"
            onPress={() =>
              Alert.alert(
                "Coming Soon",
                "This feature is currently under development."
              )
            }
            styles={styles}
            colors={colors}
          />
          <View style={styles.divider} />
          <MenuItem
            label="Notifications"
            icon="notifications-outline"
            onPress={() =>
              Alert.alert(
                "Coming Soon",
                "This feature is currently under development."
              )
            }
            styles={styles}
            colors={colors}
          />
          <View style={styles.divider} />
          <MenuItem
            label="Manage Categories"
            icon="pricetag-outline"
            onPress={() =>
              Alert.alert(
                "Coming Soon",
                "This feature is currently under development."
              )
            }
            styles={styles}
            colors={colors}
          />
          <View style={styles.divider} />
          <MenuItem
            label={isDark ? "Light Mode" : "Dark Mode"}
            icon={isDark ? "sunny-outline" : "moon-outline"}
            onPress={toggleTheme}
            showChevron={false}
            styles={styles}
            colors={colors}
          />
        </MenuSection>

        {/* Logout Section */}
        <View style={styles.section}>
          <View style={styles.sectionCard}>
            <MenuItem
              label="Logout"
              icon="log-out-outline"
              onPress={logout}
              danger
              showChevron={false}
              styles={styles}
              colors={colors}
            />
          </View>
        </View>
      </ScrollView>
    </AppLayout>
  );
}

const makeStyles = (colors: ColorScheme, isDark: boolean) => StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
  },

  // Profile card
  profileCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 24,
    alignItems: "center",
    marginBottom: 24,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#EEEDFE",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  avatarText: {
    fontSize: 26,
    fontWeight: typography.semibold,
    color: "#3C3489",
  },
  name: {
    fontSize: typography.lg,
    fontWeight: typography.bold,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  email: {
    fontSize: typography.sm,
    color: colors.textSecondary,
  },

  // Sections
  section: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: typography.semibold,
    color: colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 8,
    marginLeft: 4,
  },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: colors.border,
    overflow: "hidden",
  },

  // Menu items
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  menuText: {
    fontSize: typography.md,
    color: colors.textPrimary,
  },
  menuTextDanger: {
    color: colors.error,
  },
  chevron: {
    fontSize: 20,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  divider: {
    height: 0.5,
    backgroundColor: colors.border,
    marginLeft: 16,
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.backgroundSecondary,
    justifyContent: "center",
    alignItems: "center",
  },
  iconWrapDanger: {
    backgroundColor: isDark ? "#2C0A0A" : "#FCEBEB",
  },
});