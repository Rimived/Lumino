import { axiosInstance } from "@/services/api";
import type { Coupon, PaginatedResponse } from "@/types";

export const couponService = {
  getCoupons: async (params?: {
    page?: number;
    size?: number;
  }): Promise<PaginatedResponse<Coupon>> => {
    const response = await axiosInstance.get("/coupons", { params });
    return response.data;
  },

  createCoupon: async (data: any): Promise<Coupon> => {
    const response = await axiosInstance.post("/coupons", data);
    return response.data;
  },

  updateCoupon: async (id: number, data: any): Promise<Coupon> => {
    const response = await axiosInstance.put(`/coupons/${id}`, data);
    return response.data;
  },

  deleteCoupon: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/coupons/${id}`);
  },
};
