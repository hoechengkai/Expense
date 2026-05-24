type CategoryIcon = {
  name: string; // Ionicons name
  color: string;
  background: string;
};

export const CATEGORY_ICON_MAP: Record<string, CategoryIcon> = {
  // Expenses
  food: { name: "fast-food-outline", color: "#E67E22", background: "#FEF3E7" },
  transport: { name: "car-outline", color: "#2980B9", background: "#EAF4FB" },
  shopping: { name: "bag-outline", color: "#8E44AD", background: "#F5EEF8" },
  entertainment: { name: "game-controller-outline", color: "#E74C3C", background: "#FDEDEC" },
  health: { name: "heart-outline", color: "#E74C3C", background: "#FDEDEC" },
  utilities: { name: "flash-outline", color: "#F39C12", background: "#FEF9E7" },
  // Income
  salary: { name: "cash-outline", color: "#27AE60", background: "#EAFAF1" },
  freelance: { name: "laptop-outline", color: "#27AE60", background: "#EAFAF1" },
  investment: { name: "trending-up-outline", color: "#27AE60", background: "#EAFAF1" },

  // Fallback
  default: { name: "ellipse-outline", color: "#95A5A6", background: "#F2F3F4" },
};

export function getCategoryIcon(category?: string): CategoryIcon {
  if (!category) return CATEGORY_ICON_MAP.default;
  const key = category.toLowerCase().trim();
  return CATEGORY_ICON_MAP[key] ?? CATEGORY_ICON_MAP.default;
}