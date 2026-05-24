// constants/theme.ts

export const lightColors = {
  // Primary
  primaryLight: "#6ea8f7",
  primary: "#3b82f6",
  primaryDark: "#1d4ed8",

  // Background
  background: "#F2F2F7",
  backgroundSecondary: "#E5E5EA",
  surface: "#FFFFFF",
  surfaceRaised: "#F0F4FF",

  // Text
  textPrimary: "#1C1C1E",
  textSecondary: "#6B7280",
  textMuted: "#9CA3AF",
  textFaint: "#FFFFFFBF",

  // Border
  border: "#E5E7EB",
  borderDark: "#D1D5DB",

  // Status
  success: "#34C759",
  error: "#FF3B30",
  warning: "#FF9500",
  info: "#007AFF",

  // Categories
  food:          "#FF9500",
  transport:     "#8B5CF6",
  entertainment: "#EC4899",
  shopping:      "#14B8A6",
  health:        "#FF3B30",
  other:         "#6B7280",

  white: "#FFFFFF",
  black: "#000000",
  unfocused: "#9CA3AF",
  navy: "#0F1729",
  navyLight: "#1E2D4D",
};

export const darkColors: typeof lightColors = {
  // Primary — electric blue
  primaryLight: "#4D9FFF",
  primary: "#0A84FF",
  primaryDark: "#0066CC",

  // Background — deep navy-black
  background: "#0A0B0F",
  backgroundSecondary: "#12131A",
  surface: "#1A1B25",
  surfaceRaised: "#22243A",

  // Text
  textPrimary: "#FFFFFF",
  textSecondary: "#7B8096",
  textMuted: "#3A3D52",
  textFaint: "#FFFFFF15",

  // Border
  border: "#1E2035",
  borderDark: "#252840",

  // Status — desaturated, fits the dark navy palette
  success: "#1DB864",
  error: "#E05555",
  warning: "#E09B1A",
  info: "#0A84FF",

  // Categories — all pulled from the same cool/neon family
  food:          "#F97316",     // warm orange, stands out without clashing
  transport:     "#818CF8",     // indigo-purple, cooler than violet
  entertainment: "#E879F9",     // fuchsia, crypto-chart pink
  shopping:      "#06B6D4",     // cyan — distinct from primary blue
  health:        "#E05555",     // matches error, consistent red family
  other:         "#4B5563",     // neutral dark grey

  white: "#FFFFFF",
  black: "#000000",
  unfocused: "#3A3D52",
  navy: "#FFFFFF",
  navyLight: "#7B8096",
};

export type ColorScheme = typeof lightColors;