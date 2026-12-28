import { axiosInstance } from "@/services/api";
import type { Product, PaginatedResponse } from "@/types";

export const productService = {
  getProducts: async (params?: {
    keyword?: string;
    categoryId?: number;
    brandId?: number;
    page?: number;
    size?: number;
  }): Promise<PaginatedResponse<Product>> => {
    const response = await axiosInstance.get("/products", { params });
    return response.data.data;
  },

  getProduct: async (id: number): Promise<Product> => {
    const response = await axiosInstance.get(`/admin/products/${id}`);
    return response.data.data;
  },

  createProduct: async (data: any): Promise<Product> => {
    const response = await axiosInstance.post("/admin/products", data);
    return response.data.data;
  },

  updateProduct: async (id: number, data: any): Promise<Product> => {
    const response = await axiosInstance.put(`/admin/products/${id}`, data);
    return response.data.data;
  },

  deleteProduct: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/admin/products/${id}`);
  },
};
