import { axiosInstance } from "@/services/api";
import { extractApiData } from "@/lib/api-response";
import type { Order, CheckoutRequest, CheckoutResponse, OrderListResponse } from "@/types/order";

export const orderService = {
  checkout: async (data: CheckoutRequest): Promise<CheckoutResponse> => {
    const response = await axiosInstance.post("/orders/checkout", data);
    return extractApiData(response.data);
  },

  getOrder: async (orderId: number): Promise<Order> => {
    const response = await axiosInstance.get(`/orders/${orderId}`);
    return extractApiData(response.data);
  },

  getOrders: async (page?: number, size?: number): Promise<OrderListResponse> => {
    const response = await axiosInstance.get("/orders", { params: { page, size } });
    return extractApiData(response.data);
  },

  cancelOrder: async (orderId: number): Promise<Order> => {
    const response = await axiosInstance.post(`/orders/${orderId}/cancel`);
    return extractApiData(response.data);
  },

  createRazorpayOrder: async (orderId: number): Promise<any> => {
    const response = await axiosInstance.post(`/payments/razorpay/create/${orderId}`);
    return extractApiData(response.data);
  },

  verifyRazorpayPayment: async (
    razorpayOrderId: string,
    razorpayPaymentId: string,
    razorpaySignature: string
  ): Promise<any> => {
    const response = await axiosInstance.post("/payments/razorpay/verify", {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });
    return extractApiData(response.data);
  },
};
