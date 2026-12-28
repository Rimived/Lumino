import { axiosInstance } from "@/services/api";
import { extractApiData } from "@/lib/api-response";
import type { Cart, AddToCartRequest, UpdateCartItemRequest } from "@/types/cart";

export const cartService = {
  getCart: async (sessionId?: string): Promise<Cart> => {
    const headers: Record<string, string> = {};
    if (sessionId) headers["X-Session-Id"] = sessionId;
    const response = await axiosInstance.get("/cart", { headers });
    return extractApiData(response.data);
  },

  addToCart: async (data: AddToCartRequest, sessionId?: string): Promise<Cart> => {
    const headers: Record<string, string> = {};
    if (sessionId) headers["X-Session-Id"] = sessionId;
    const response = await axiosInstance.post("/cart/add", data, { headers });
    return extractApiData(response.data);
  },

  updateCartItem: async (
    itemId: number,
    data: UpdateCartItemRequest,
    sessionId?: string
  ): Promise<Cart> => {
    const headers: Record<string, string> = {};
    if (sessionId) headers["X-Session-Id"] = sessionId;
    const response = await axiosInstance.put(`/cart/items/${itemId}`, data, { headers });
    return extractApiData(response.data);
  },

  removeFromCart: async (itemId: number, sessionId?: string): Promise<Cart> => {
    const headers: Record<string, string> = {};
    if (sessionId) headers["X-Session-Id"] = sessionId;
    const response = await axiosInstance.delete(`/cart/items/${itemId}`, { headers });
    return extractApiData(response.data);
  },

  clearCart: async (sessionId?: string): Promise<void> => {
    const headers: Record<string, string> = {};
    if (sessionId) headers["X-Session-Id"] = sessionId;
    await axiosInstance.delete("/cart", { headers });
  },
};
