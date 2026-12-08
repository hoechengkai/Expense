// constants/theme.ts

export const lightColors = {
  // Primary
  primaryLight: "#DCE8FF",
  primary: "#315FEA",
  primaryDark: "#244BC2",

  // Background
  background: "#F6F6F6",
  backgroundSecondary: "#EFEFF1",
  surface: "#FFFFFF",
  surfaceRaised: "#F3F5FA",

  // Text
  textPrimary: "#111111",
  textSecondary: "#71717A",
  textMuted: "#A1A1AA",
  textFaint: "#FFFFFFBF",

  // Border
  border: "#E5E5EA",
  borderDark: "#D4D4D8",

  // Status
  success: "#10B981",
  error: "#EF4444",
  warning: "#F59E0B",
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
  primaryLight: "#3D8FFF",
primary: "#0078F0",
primaryDark: "#005FC2",

  // Background — deep navy-black
  background: "#101114",
  backgroundSecondary: "#222329",
  surface: "#18191D",
  surfaceRaised: "#292A31",

  // Text
  textPrimary: "#F4F4F5",
  textSecondary: "#A1A1AA",
  textMuted: "#71717A",
  textFaint: "#FFFFFF15",

  // Border
  border: "rgba(255,255,255,0.08)",
  borderDark: "rgba(255,255,255,0.14)",

  // Status — desaturated, fits the dark navy palette
  success: "#10B981",
  error: "#F87171",
  warning: "#FBBF24",
  info: "#0A84FF",

  // Categories — all pulled from the same cool/neon family
  food:          "#F97316",     // warm orange, stands out without clashing
  transport:     "#818CF8",     // indigo-purple, cooler than violet
  entertainment: "#E879F9",     // fuchsia, crypto-chart pink
  shopping:      "#06B6D4",     // cyan — distinct from primary blue
  health:        "#E05555",     // matches error, consistent red family
  other:         "#71717A",

  white: "#FFFFFF",
  black: "#000000",
  unfocused: "#3A3D52",
  navy: "#FFFFFF",
  navyLight: "#7B8096",
};

export type ColorScheme = typeof lightColors;
