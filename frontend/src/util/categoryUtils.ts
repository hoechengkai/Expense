import { Category } from "../types/category";

export const getCategoryData = (categoryName: string, categories: Category[], fallbackColor: string, fallbackBg: string) => {
  const match = categories.find(c => c.name === categoryName);
  return {
    icon: match?.icon ?? "ellipse-outline",
    color: match?.color ?? fallbackColor,
    background: match ? `${match.color}22` : fallbackBg,
  };
};