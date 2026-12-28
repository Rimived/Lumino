export interface CartItem {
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
  stockQuantity?: number;
  inStock: boolean;
}

export interface Cart {
  id: number;
  items: CartItem[];
  subtotal: number;
  totalItems: number;
  discountAmount: number;
  finalTotal: number;
  itemCount: number;
}

export interface AddToCartRequest {
  productId: number;
  variantId?: number;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}
