package com.lumina.dto.order;

import com.lumina.entity.Order;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderResponse {
    private Long id;
    private String orderNumber;
    private Order.OrderStatus status;
    private BigDecimal subtotal;
    private BigDecimal shippingCharges;
    private BigDecimal taxAmount;
    private BigDecimal discountAmount;
    private BigDecimal totalAmount;
    private String couponCode;
    private Order.PaymentStatus paymentStatus;
    private String shippingAddress;
    private String billingAddress;
    private String trackingNumber;
    private Instant estimatedDelivery;
    private Instant createdAt;
    private Instant updatedAt;
    private List<OrderItemResponse> items;
    private PaymentResponse payment;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderItemResponse {
    private Long id;
    private Long productId;
    private String productName;
    private String productSlug;
    private String productImageUrl;
    private Long variantId;
    private String variantName;
    private Integer quantity;
    private BigDecimal unitPrice;
    private BigDecimal discount;
    private BigDecimal total;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaymentResponse {
    private Long id;
    private String transactionId;
    private BigDecimal amount;
    private com.lumina.entity.Payment.PaymentProvider provider;
    private com.lumina.entity.Payment.PaymentStatus status;
    private String paymentMethod;
    private java.time.Instant paidAt;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderListResponse {
    private List<OrderResponse> orders;
    private Integer page;
    private Integer size;
    private Long totalElements;
    private Integer totalPages;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CheckoutRequest {
    @NotNull(message = "Shipping address ID is required")
    private Long shippingAddressId;

    private Long billingAddressId;

    private String couponCode;

    @NotNull(message = "Payment provider is required")
    private com.lumina.entity.Payment.PaymentProvider paymentProvider;

    private String paymentMethod; // COD, UPI, CARD, NET_BANKING
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CheckoutResponse {
    private Long orderId;
    private String orderNumber;
    private BigDecimal totalAmount;
    private com.lumina.entity.Order.PaymentStatus paymentStatus;
    private String paymentUrl; // For Razorpay redirect
    private String razorpayOrderId; // For Razorpay integration
    private String message;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderStatusUpdateRequest {
    @NotNull(message = "Order status is required")
    private Order.OrderStatus status;

    private String trackingNumber;
}
