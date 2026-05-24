import client from "./client";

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

export const analyticApi = {
  getSummary: async (params: {
    range: string;
    month?: number | null;
    year?: number | null;
    type?: string;
  }): Promise<NetChartResponse> => {
    const res = await client.get("/analytics/summary", {
      params,
    });
    return res.data;
  },

  getCategory: async (params: {
    range: string;
    month?: number | null;
    year?: number | null;
    type: string;
  }): Promise<CategoryBreakdown[]> => {
    const res = await client.get("/analytics/category", {
      params,
    });
    console.log(res.data)
    return res.data;
  },
};