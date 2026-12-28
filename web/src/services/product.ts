import { axiosInstance } from "@/services/api";
import { extractApiData } from "@/lib/api-response";
import type { Product, ProductListResponse, Category, Brand } from "@/types";

export const productService = {
  getProducts: async (params?: {
    keyword?: string;
    categoryId?: number;
    brandId?: number;
    minPrice?: number;
    maxPrice?: number;
    sortBy?: string;
    sortDir?: string;
    page?: number;
    size?: number;
  }): Promise<ProductListResponse> => {
    const response = await axiosInstance.get("/products", { params });
    return extractApiData(response.data);
  },

  getProduct: async (slug: string): Promise<Product> => {
    const response = await axiosInstance.get(`/products/${slug}`);
    return extractApiData(response.data);
  },

  getFeaturedProducts: async (): Promise<Product[]> => {
    const response = await axiosInstance.get("/products/featured");
    return extractApiData(response.data);
  },

  getBestsellerProducts: async (): Promise<Product[]> => {
    const response = await axiosInstance.get("/products/bestsellers");
    return extractApiData(response.data);
  },

  getNewArrivals: async (): Promise<Product[]> => {
    const response = await axiosInstance.get("/products/new-arrivals");
    return extractApiData(response.data);
  },

  getCategories: async (): Promise<Category[]> => {
    const response = await axiosInstance.get("/products/categories");
    return extractApiData(response.data);
  },

  getBrands: async (): Promise<Brand[]> => {
    const response = await axiosInstance.get("/products/brands");
    return extractApiData(response.data);
  },
};
