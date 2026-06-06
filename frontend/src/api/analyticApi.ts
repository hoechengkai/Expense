import client from "./client";
import { CategoryBreakdown, NetChartResponse } from "../types/analytic";

export const analyticApi = {
  getSummary: async (params: {
    range: string;
    month?: number | null;
    year?: number | null;
  }): Promise<NetChartResponse> => {
    const { data, error } = await client.rpc('get_summary', {
      p_range: params.range,
      p_month: params.month ?? null,
      p_year: params.year ?? null,
    });
    if (error) throw error;
    return data as NetChartResponse;
  },

  getCategory: async (params: {
    range: string;
    month?: number | null;
    year?: number | null;
    type: string;
  }): Promise<CategoryBreakdown[]> => {
    const { data, error } = await client.rpc('get_category_breakdown', {
      p_range: params.range,
      p_type: params.type,
      p_month: params.month ?? null,
      p_year: params.year ?? null,
    });
    if (error) throw error;
    return data as CategoryBreakdown[];
  },
};