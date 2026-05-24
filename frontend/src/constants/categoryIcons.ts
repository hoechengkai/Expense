type CategoryIcon = {
  name: string;
  color: string;
  lightBackground: string;
  darkBackground: string;
};

export const CATEGORY_ICON_MAP: Record<string, CategoryIcon> = {
  food: { name: "fast-food-outline", color: "#FF8C00", lightBackground: "#FFF3E0", darkBackground: "#1F1600" },
  transport: { name: "car-outline", color: "#A78BFA", lightBackground: "#F3EEFF", darkBackground: "#13102A" },
  entertainment: { name: "game-controller-outline", color: "#F472B6", lightBackground: "#FDE8F3", darkBackground: "#20101A" },
  shopping: { name: "bag-outline", color: "#00D68F", lightBackground: "#E6FBF5", darkBackground: "#00150F" },
  health: { name: "heart-outline", color: "#FF4D4D", lightBackground: "#FFE8E8", darkBackground: "#200A0A" },
  utilities: { name: "flash-outline", color: "#FFB800", lightBackground: "#FFF8E0", darkBackground: "#1A1400" },
  salary: { name: "cash-outline", color: "#00D68F", lightBackground: "#E6FBF5", darkBackground: "#00150F" },
  freelance: { name: "laptop-outline", color: "#0A84FF", lightBackground: "#E8F3FF", darkBackground: "#001528" },
  investment: { name: "trending-up-outline", color: "#0A84FF", lightBackground: "#E8F3FF", darkBackground: "#001528" },
  default: { name: "ellipse-outline", color: "#7B8096", lightBackground: "#F1F1F4", darkBackground: "#12131A" },
};

export function getCategoryIcon(category?: string, isDark?: boolean) {
  const entry = CATEGORY_ICON_MAP[category?.toLowerCase().trim() ?? ""]
    ?? CATEGORY_ICON_MAP.default;

  return {
    name: entry.name,
    color: entry.color,
    background: isDark ? entry.darkBackground : entry.lightBackground,
  };
}