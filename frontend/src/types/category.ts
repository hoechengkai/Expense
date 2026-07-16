export type Category = {
  id: string;
  name: string;
  icon: string;
  color: string;
  hidden: boolean;
  created_at: string;
  type: "EXPENSE" | "INCOME";
};