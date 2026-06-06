export type Insight = {
  type: string;
  title: string;
  label?: string;
  amount: number;
};

export type NetChartResponse = {
  range: string;
  data: { date: string; net: number }[];
  net: number;
  inflow: number;
  outflow: number;
  insights: Insight[];
};

export type CategoryBreakdown = {
  category: string;
  value: number;
};