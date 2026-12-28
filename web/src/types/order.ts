export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  productSlug: string;
  productImageUrl?: string;
  variantId?: number;
  variantName?: string;
  quantity: number;
  unitPrice: number;
  discount?: number;
  total: number;
}

export interface Payment {
  id: number;
  transactionId: string;
  amount: number;
  provider: "RAZORPAY" | "COD" | "UPI" | "CREDIT_CARD" | "DEBIT_CARD" | "NET_BANKING";
  status: "PENDING" | "PAID" | "FAILED" | "REFUNDED" | "PARTIALLY_REFUNDED";
  paymentMethod?: string;
  paidAt?: string;
}

export interface Order {
  id: number;
  orderNumber: string;
  status: "PENDING" | "CONFIRMED" | "PROCESSING" | "SHIPPED" | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED" | "RETURNED";
  subtotal: number;
  shippingCharges: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  couponCode?: string;
  paymentStatus: "PENDING" | "PAID" | "FAILED" | "REFUNDED" | "PARTIALLY_REFUNDED";
  shippingAddress?: string;
  billingAddress?: string;
  trackingNumber?: string;
  estimatedDelivery?: string;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  payment?: Payment;
}

export interface CheckoutRequest {
  shippingAddressId: number;
  billingAddressId?: number;
  couponCode?: string;
  paymentProvider: "RAZORPAY" | "COD" | "UPI" | "CREDIT_CARD" | "DEBIT_CARD" | "NET_BANKING";
  paymentMethod?: string;
}

export interface CheckoutResponse {
  orderId: number;
  orderNumber: string;
  totalAmount: number;
  paymentStatus: string;
  paymentUrl?: string;
  razorpayOrderId?: string;
  message: string;
}

export interface OrderListResponse {
  orders: Order[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}
