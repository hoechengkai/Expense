import client from "./client";

export const analyticApi = {
  getSummary: async (params: {
    range: string;
    month?: number | null;
    year?: number | null;
    type?: string;
  }) => {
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
  }) => {
    const res = await client.get("/analytics/category", {
      params,
    });
    return res.data.data;
  },
};