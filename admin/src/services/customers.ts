import { axiosInstance } from "@/services/api";
import type { User, PaginatedResponse } from "@/types";

export const customerService = {
  getCustomers: async (params?: {
    page?: number;
    size?: number;
    search?: string;
  }): Promise<PaginatedResponse<User>> => {
    const response = await axiosInstance.get("/admin/customers", { params });
    return response.data.data;
  },

  getCustomer: async (id: number): Promise<User> => {
    const response = await axiosInstance.get(`/admin/customers/${id}`);
    return response.data.data;
  },

  updateCustomerStatus: async (id: number, isActive: boolean): Promise<User> => {
    const response = await axiosInstance.put(`/admin/customers/${id}/status`, { isActive });
    return response.data.data;
  },
};
