export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  pendingOrders: number;
  lowStockAlerts: number;
}

export interface SalesDataPoint {
  name: string;
  sales: number;
  orders: number;
}

export interface BestSellingProduct {
  id: number;
  name: string;
  image: string;
  sales: number;
  revenue: number;
}

export interface RecentOrder {
  id: number;
  orderNumber: string;
  customerName: string;
  total: number;
  status: string;
  date: string;
}

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  totalOrders?: number;
  totalSpent?: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  sku?: string;
  basePrice: number;
  discountPrice?: number;
  isActive: boolean;
  isFeatured: boolean;
  isBestseller: boolean;
  category: { id: number; name: string };
  brand: { id: number; name: string };
  stockQuantity?: number;
  createdAt: string;
}

export interface Order {
  id: number;
  orderNumber: string;
  userId: number;
  user?: User;
  status: string;
  subtotal: number;
  shippingCharges: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  paymentStatus: string;
  createdAt: string;
  items?: any[];
}

export interface Coupon {
  id: number;
  code: string;
  type: string;
  value: number;
  minOrderValue?: number;
  maxDiscount?: number;
  usageLimit?: number;
  usedCount: number;
  startsAt: string;
  expiresAt: string;
  isActive: boolean;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  timestamp: string;
  traceId?: string;
}

export interface PaginatedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}
