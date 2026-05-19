import client from "./client";

export const analyticApi = {
  getNet: async (params: {
    range: string;
    month?: number | null;
    year?: number | null;
    type?: string;
  }) => {
    const res = await client.get("/analytics/net", {
      params,
    });
    return res.data.data;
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