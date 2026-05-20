import { StyleSheet } from "react-native";
import { colors, typography } from "./index";
import { cardShadow } from "./shadow";
import { spacing } from "./spacing";

export const sharedStyles = StyleSheet.create({
  // Layout
  appHeader: {
    alignItems: "flex-start",
    marginBottom: spacing.xl,
  },
  appName: {
    fontSize: typography.xxxl,
    fontWeight: typography.bold,
    color: colors.primary,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topHeader: {
    position: "absolute",
    top: 120,
    left: spacing.xl,
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  title: {
    fontSize: typography.xxxl,
    fontWeight: typography.bold,
    marginBottom: spacing.sm,
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: typography.md,
    color: colors.textSecondary,
    marginBottom: spacing.xxl,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.md,
    marginBottom: spacing.lg,
    fontSize: typography.md,
    color: colors.textPrimary,
    backgroundColor: colors.backgroundSecondary,
  },

  // buttons
  button: {
    backgroundColor: colors.primary,
    padding: spacing.lg,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  buttonDisabled: {
    backgroundColor: colors.primaryLight,
  },
  buttonText: {
    color: colors.white,
    fontSize: typography.md,
    fontWeight: typography.bold,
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

  // register subtext
  registerText: {
    textAlign: "center",
    color: colors.textSecondary,
    fontSize: typography.sm,
  },
  registerLink: {
    color: colors.primary,
    fontWeight: typography.bold,
  },
  
  // category pill
  categoryPill: {
    alignSelf: "flex-start",
    backgroundColor: "#f2f4f7",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },

  categoryPillText: {
    fontSize: typography.xs,
    color: colors.textSecondary
  },

  hiddenInput: {
    position: "absolute",
    opacity: 0,
    width: "100%",
    height: "100%",
  },

  // chip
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
});