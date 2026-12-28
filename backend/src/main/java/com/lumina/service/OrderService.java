package com.lumina.service;

import com.lumina.dto.order.*;
import com.lumina.entity.*;
import com.lumina.exception.ApiException;
import com.lumina.repository.*;
import com.lumina.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final PaymentRepository paymentRepository;
    private final CouponRepository couponRepository;
    private final InventoryRepository inventoryRepository;
    private final ProductVariantRepository variantRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;

    @Transactional
    public CheckoutResponse checkout(Long userId, String sessionId, CheckoutRequest request) {
        Cart cart = cartRepository.findByUserId(userId)
            .or(() -> cartRepository.findBySessionId(sessionId))
            .orElseThrow(() -> new ApiException("Cart is empty", 400));

        List<CartItem> items = cartItemRepository.findByCart(cart);
        if (items.isEmpty()) {
            throw new ApiException("Cart is empty", 400);
        }

        // Validate stock
        for (CartItem item : items) {
            Integer stock = item.getVariant() != null ? item.getVariant().getStockQuantity() : 0;
            if (stock < item.getQuantity()) {
                throw new ApiException("Insufficient stock for " + item.getProduct().getName(), 400);
            }
        }

        // Calculate amounts
        BigDecimal subtotal = items.stream()
            .map(CartItem::getTotal)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal discountAmount = BigDecimal.ZERO;
        Coupon coupon = null;

        if (request.getCouponCode() != null && !request.getCouponCode().isEmpty()) {
            coupon = couponRepository.findByCode(request.getCouponCode())
                .orElseThrow(() -> new ApiException("Invalid coupon code", 400));

            Instant now = Instant.now();
            if (!coupon.getIsActive() || coupon.getStartsAt().isAfter(now) || coupon.getExpiresAt().isBefore(now)) {
                throw new ApiException("Coupon is expired or not active", 400);
            }

            if (coupon.getMinOrderValue() != null && subtotal.compareTo(coupon.getMinOrderValue()) < 0) {
                throw new ApiException("Minimum order value for coupon is " + coupon.getMinOrderValue(), 400);
            }

            if (coupon.getType() == Coupon.CouponType.PERCENTAGE) {
                discountAmount = subtotal.multiply(coupon.getValue()).divide(BigDecimal.valueOf(100));
                if (coupon.getMaxDiscount() != null && discountAmount.compareTo(coupon.getMaxDiscount()) > 0) {
                    discountAmount = coupon.getMaxDiscount();
                }
            } else {
                discountAmount = coupon.getValue();
            }
        }

        BigDecimal shippingCharges = subtotal.compareTo(BigDecimal.valueOf(500)) >= 0
            ? BigDecimal.ZERO
            : BigDecimal.valueOf(50);
        BigDecimal taxAmount = subtotal.multiply(BigDecimal.valueOf(0.18)); // 18% tax
        BigDecimal totalAmount = subtotal.add(shippingCharges).add(taxAmount).subtract(discountAmount);

        if (totalAmount.compareTo(BigDecimal.ZERO) < 0) {
            totalAmount = BigDecimal.ZERO;
        }

        // Get addresses
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException("User not found", 404));

        // Create order
        String orderNumber = "LUM" + System.currentTimeMillis() + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Order order = Order.builder()
            .orderNumber(orderNumber)
            .user(user)
            .status(Order.OrderStatus.PENDING)
            .subtotal(subtotal)
            .shippingCharges(shippingCharges)
            .taxAmount(taxAmount)
            .discountAmount(discountAmount)
            .totalAmount(totalAmount)
            .couponCode(coupon != null ? coupon.getCode() : null)
            .paymentStatus(Order.PaymentStatus.PENDING)
            .shippingAddress(request.getShippingAddressId() != null ? "address_id:" + request.getShippingAddressId() : "guest")
            .build();

        order = orderRepository.save(order);

        // Create order items and reduce stock
        for (CartItem cartItem : items) {
            OrderItem orderItem = OrderItem.builder()
                .order(order)
                .product(cartItem.getProduct())
                .variant(cartItem.getVariant())
                .quantity(cartItem.getQuantity())
                .unitPrice(cartItem.getUnitPrice())
                .discount(cartItem.getDiscount())
                .total(cartItem.getTotal())
                .build();
            orderItemRepository.save(orderItem);

            // Reduce stock
            if (cartItem.getVariant() != null) {
                ProductVariant variant = cartItem.getVariant();
                variant.setStockQuantity(variant.getStockQuantity() - cartItem.getQuantity());
                variantRepository.save(variant);
            }
        }

        // Create payment record
        Payment payment = Payment.builder()
            .order(order)
            .transactionId("TXN" + System.currentTimeMillis())
            .amount(totalAmount)
            .provider(request.getPaymentProvider())
            .paymentMethod(request.getPaymentMethod())
            .status(Payment.PaymentStatus.PENDING)
            .build();
        payment = paymentRepository.save(payment);

        // If COD, mark as paid immediately (simulation)
        if (request.getPaymentProvider() == com.lumina.entity.Payment.PaymentProvider.COD) {
            payment.setStatus(Payment.PaymentStatus.PAID);
            payment.setPaidAt(Instant.now());
            paymentRepository.save(payment);
            order.setPaymentStatus(Order.PaymentStatus.PAID);
            order.setStatus(Order.OrderStatus.CONFIRMED);
            orderRepository.save(order);
        }

        // Clear cart
        cartItemRepository.deleteByCart(cart);

        // Update coupon usage
        if (coupon != null) {
            coupon.setUsedCount(coupon.getUsedCount() + 1);
            couponRepository.save(coupon);
        }

        log.info("Order created: {} for user {}", orderNumber, userId);

        return CheckoutResponse.builder()
            .orderId(order.getId())
            .orderNumber(order.getOrderNumber())
            .totalAmount(totalAmount)
            .paymentStatus(order.getPaymentStatus())
            .razorpayOrderId(order.getId().toString())
            .message("Order created successfully")
            .build();
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long orderId, Long userId) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new ApiException("Order not found", 404));

        if (!order.getUser().getId().equals(userId)) {
            throw new ApiException("Order does not belong to this user", 403);
        }

        return buildOrderResponse(order);
    }

    @Transactional(readOnly = true)
    public OrderListResponse getUserOrders(Long userId, Integer page, Integer size) {
        PageRequest pageable = PageRequest.of(page != null ? page : 0, size != null ? size : 10,
            Sort.by("createdAt").descending());

        Page<Order> orderPage = orderRepository.findByUser(
            userRepository.findById(userId).orElseThrow(() -> new ApiException("User not found", 404)),
            pageable
        );

        List<OrderResponse> responses = orderPage.getContent().stream()
            .map(this::buildOrderResponse)
            .collect(Collectors.toList());

        return OrderListResponse.builder()
            .orders(responses)
            .page(orderPage.getNumber())
            .size(orderPage.getSize())
            .totalElements(orderPage.getTotalElements())
            .totalPages(orderPage.getTotalPages())
            .build();
    }

    @Transactional
    public OrderResponse cancelOrder(Long orderId, Long userId) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new ApiException("Order not found", 404));

        if (!order.getUser().getId().equals(userId)) {
            throw new ApiException("Order does not belong to this user", 403);
        }

        if (order.getStatus() == Order.OrderStatus.DELIVERED || order.getStatus() == Order.OrderStatus.CANCELLED) {
            throw new ApiException("Order cannot be cancelled", 400);
        }

        order.setStatus(Order.OrderStatus.CANCELLED);
        order = orderRepository.save(order);

        // Restore stock
        List<OrderItem> items = orderItemRepository.findByOrder(order);
        for (OrderItem item : items) {
            if (item.getVariant() != null) {
                ProductVariant variant = item.getVariant();
                variant.setStockQuantity(variant.getStockQuantity() + item.getQuantity());
                variantRepository.save(variant);
            }
        }

        log.info("Order cancelled: {}", order.getOrderNumber());
        return buildOrderResponse(order);
    }

    @Transactional
    public OrderResponse updateOrderStatus(Long orderId, OrderStatusUpdateRequest request) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new ApiException("Order not found", 404));

        order.setStatus(request.getStatus());
        if (request.getTrackingNumber() != null) {
            order.setTrackingNumber(request.getTrackingNumber());
        }

        order = orderRepository.save(order);
        log.info("Order status updated: {} -> {}", order.getOrderNumber(), request.getStatus());
        return buildOrderResponse(order);
    }

    private OrderResponse buildOrderResponse(Order order) {
        List<OrderItemResponse> itemResponses = order.getItems().stream()
            .map(item -> {
                String imageUrl = item.getProduct().getImages().stream()
                    .filter(com.lumina.entity.ProductImage::getIsPrimary)
                    .findFirst()
                    .map(com.lumina.entity.ProductImage::getUrl)
                    .orElse(null);

                return OrderItemResponse.builder()
                    .id(item.getId())
                    .productId(item.getProduct().getId())
                    .productName(item.getProduct().getName())
                    .productSlug(item.getProduct().getSlug())
                    .productImageUrl(imageUrl)
                    .variantId(item.getVariant() != null ? item.getVariant().getId() : null)
                    .variantName(item.getVariant() != null ? item.getVariant().getVariantName() : null)
                    .quantity(item.getQuantity())
                    .unitPrice(item.getUnitPrice())
                    .discount(item.getDiscount())
                    .total(item.getTotal())
                    .build();
            })
            .collect(Collectors.toList());

        PaymentResponse paymentResponse = null;
        if (order.getId() != null) {
            com.lumina.entity.Payment payment = paymentRepository.findByOrderId(order.getId());
            if (payment != null) {
                paymentResponse = PaymentResponse.builder()
                    .id(payment.getId())
                    .transactionId(payment.getTransactionId())
                    .amount(payment.getAmount())
                    .provider(payment.getProvider())
                    .status(payment.getStatus())
                    .paymentMethod(payment.getPaymentMethod())
                    .paidAt(payment.getPaidAt())
                    .build();
            }
        }

        return OrderResponse.builder()
            .id(order.getId())
            .orderNumber(order.getOrderNumber())
            .status(order.getStatus())
            .subtotal(order.getSubtotal())
            .shippingCharges(order.getShippingCharges())
            .taxAmount(order.getTaxAmount())
            .discountAmount(order.getDiscountAmount())
            .totalAmount(order.getTotalAmount())
            .couponCode(order.getCouponCode())
            .paymentStatus(order.getPaymentStatus())
            .shippingAddress(order.getShippingAddress())
            .billingAddress(order.getBillingAddress())
            .trackingNumber(order.getTrackingNumber())
            .estimatedDelivery(order.getEstimatedDelivery())
            .createdAt(order.getCreatedAt())
            .updatedAt(order.getUpdatedAt())
            .items(itemResponses)
            .payment(paymentResponse)
            .build();
    }
}
