import { StyleSheet } from "react-native";
import { typography } from "./index";
import { spacing } from "./spacing";
import { ColorScheme } from "./theme";

export const makeSharedStyles = (colors: ColorScheme) => StyleSheet.create({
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
  authContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  authIntro: {
    marginBottom: spacing.sm,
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
    borderRadius: 12,
    padding: spacing.md,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    fontSize: typography.md,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
    minHeight: 50,
  },
  section: {
    flex: 1,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: typography.xl,
    fontWeight: typography.semibold,
    marginBottom: 10,
    color: colors.textPrimary,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  // buttons
  button: {
    backgroundColor: colors.primary,
    padding: spacing.lg,
    borderRadius: 12,
    minHeight: 50,
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  buttonDisabled: {
    backgroundColor: colors.primaryLight,
  },
  buttonText: {
    color: colors.surface,
    fontSize: typography.md,
    fontWeight: typography.bold,
  },
  saveButton: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  saveText: {
    color: colors.white,
    fontWeight: typography.semibold,
  },
  cancelButton: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
    borderWidth: 1,
    borderColor: colors.border,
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

export const makeDateSelectStyles = (colors: ColorScheme, insets: any) => StyleSheet.create({
  modalRoot: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
    elevation: 50,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  sheet: {
    backgroundColor: colors.surface,
    paddingTop: 10,
    paddingBottom: insets.bottom + 12,
    paddingHorizontal: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.border,

  },
  handle: {
    width: 40,
    height: 5,
    backgroundColor: colors.border,
    borderRadius: 3,
    alignSelf: "center",
    marginBottom: 10,
  },
  sheetTitle: {
    fontSize: typography.md,
    fontWeight: typography.bold,
    marginBottom: 15,
    color: colors.textPrimary,
  },
  sheetItem: {
    paddingVertical: 14,
    borderRadius: 10,
  },
  sheetItemActive: {
    backgroundColor: colors.surfaceRaised,
  },
  sheetText: {
    fontSize: typography.md,
    color: colors.textPrimary,
    paddingStart: 10
  },
  sheetTextActive: {
    fontWeight: typography.bold,
    color: colors.primary,
  },
  periodSelector: {
    backgroundColor: colors.backgroundSecondary,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  periodText: {
    fontSize: typography.xs,
    color: colors.textPrimary,
    fontWeight: typography.semibold,
  },
});
