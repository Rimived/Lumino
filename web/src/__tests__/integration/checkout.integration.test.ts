import { describe, it, expect, vi, beforeEach } from "vitest";
import { orderService } from "@/services/order";
import { axiosInstance } from "@/services/api";

vi.mock("@/services/api", () => ({
  axiosInstance: {
    post: vi.fn(),
    get: vi.fn(),
    put: vi.fn(),
  },
}));

describe("Order Service - Checkout Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("checkout should call API with order details", async () => {
    const mockResponse = {
      data: {
        success: true,
        data: {
          orderId: 123,
          orderNumber: "LUM123456",
          totalAmount: 1299.00,
          paymentStatus: "PENDING",
          message: "Order created successfully",
        },
      },
    };
    vi.mocked(axiosInstance.post).mockResolvedValue(mockResponse);

    const result = await orderService.checkout({
      shippingAddressId: 1,
      billingAddressId: 1,
      couponCode: "SAVE20",
      paymentProvider: "RAZORPAY",
      paymentMethod: "Credit Card",
    });

    expect(axiosInstance.post).toHaveBeenCalledWith("/orders/checkout", {
      shippingAddressId: 1,
      billingAddressId: 1,
      couponCode: "SAVE20",
      paymentProvider: "RAZORPAY",
      paymentMethod: "Credit Card",
    });
    expect(result.orderId).toBe(123);
    expect(result.orderNumber).toBe("LUM123456");
  });

  it("createRazorpayOrder should call Razorpay API", async () => {
    const mockResponse = {
      data: {
        success: true,
        data: {
          razorpayOrderId: "order_123456",
          amount: 1299.00,
          currency: "INR",
          keyId: "rzp_test_123456",
          orderId: 123,
        },
      },
    };
    vi.mocked(axiosInstance.post).mockResolvedValue(mockResponse);

    const result = await orderService.createRazorpayOrder(123);

    expect(axiosInstance.post).toHaveBeenCalledWith("/payments/razorpay/create/123");
    expect(result.razorpayOrderId).toBe("order_123456");
  });

  it("verifyRazorpayPayment should call verification API", async () => {
    const mockResponse = {
      data: {
        success: true,
        data: { verified: true },
      },
    };
    vi.mocked(axiosInstance.post).mockResolvedValue(mockResponse);

    const result = await orderService.verifyRazorpayPayment(
      "order_123456",
      "pay_123456",
      "signature_123456"
    );

    expect(axiosInstance.post).toHaveBeenCalledWith("/payments/razorpay/verify", {
      razorpayOrderId: "order_123456",
      razorpayPaymentId: "pay_123456",
      razorpaySignature: "signature_123456",
    });
  });

  it("getOrders should return paginated order list", async () => {
    const mockResponse = {
      data: {
        success: true,
        data: {
          orders: [
            {
              id: 1,
              orderNumber: "LUM001",
              totalAmount: 99.99,
              status: "DELIVERED",
              paymentStatus: "PAID",
              createdAt: "2026-12-19T10:00:00Z",
            },
          ],
          page: 0,
          size: 10,
          totalElements: 1,
          totalPages: 1,
        },
      },
    };
    vi.mocked(axiosInstance.get).mockResolvedValue(mockResponse);

    const result = await orderService.getOrders(0, 10);

    expect(axiosInstance.get).toHaveBeenCalledWith("/orders", {
      params: { page: 0, size: 10 },
    });
    expect(result.orders).toHaveLength(1);
    expect(result.totalElements).toBe(1);
  });

  it("cancelOrder should call cancel API", async () => {
    const mockResponse = {
      data: {
        success: true,
        data: {
          id: 1,
          orderNumber: "LUM001",
          status: "CANCELLED",
        },
      },
    };
    vi.mocked(axiosInstance.post).mockResolvedValue(mockResponse);

    const result = await orderService.cancelOrder(1);

    expect(axiosInstance.post).toHaveBeenCalledWith("/orders/1/cancel");
    expect(result.status).toBe("CANCELLED");
  });
});
