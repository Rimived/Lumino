import { axiosInstance } from "@/services/api";
import type { DashboardStats, SalesDataPoint, BestSellingProduct, RecentOrder } from "@/types";

export const dashboardService = {
  getStats: async (): Promise<DashboardStats> => {
    const response = await axiosInstance.get("/admin/dashboard/overview");
    return response.data.data || response.data;
  },

  getSalesAnalytics: async (period?: string): Promise<SalesDataPoint[]> => {
    const response = await axiosInstance.get("/admin/dashboard/sales", { params: { period } });
    return response.data.data || response.data;
  },

  getBestSellingProducts: async (): Promise<BestSellingProduct[]> => {
    const response = await axiosInstance.get("/admin/dashboard/best-selling");
    return response.data.data || response.data;
  },

  getRecentOrders: async (): Promise<RecentOrder[]> => {
    const response = await axiosInstance.get("/admin/orders", { params: { page: 0, size: 5 } });
    return (response.data.data || response.data).orders || [];
  },
};
