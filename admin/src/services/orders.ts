import { axiosInstance } from "@/services/api";
import type { Order, PaginatedResponse } from "@/types";

export const orderService = {
  getOrders: async (params?: {
    page?: number;
    size?: number;
    status?: string;
  }): Promise<PaginatedResponse<Order>> => {
    const response = await axiosInstance.get("/admin/orders", { params });
    return response.data.data;
  },

  getOrder: async (id: number): Promise<Order> => {
    const response = await axiosInstance.get(`/admin/orders/${id}`);
    return response.data.data;
  },

  updateOrderStatus: async (id: number, status: string, trackingNumber?: string): Promise<Order> => {
    const response = await axiosInstance.put(`/admin/orders/${id}/status`, { status, trackingNumber });
    return response.data.data;
  },
};
