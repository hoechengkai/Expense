export type Category = {
  id: string;
  name: string;
  icon?: string;
  color?: string;
  created_at: string;
  type: "EXPENSE" | "INCOME";
};