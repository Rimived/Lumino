package com.lumina.controller;

import com.lumina.dto.common.ApiResponse;
import com.lumina.dto.order.*;
import com.lumina.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/orders")
@Tag(name = "Orders", description = "Order management and checkout")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
public class OrderController {

    private final OrderService orderService;

    @PostMapping("/checkout")
    @Operation(summary = "Checkout", description = "Creates an order from the shopping cart")
    public ResponseEntity<ApiResponse<CheckoutResponse>> checkout(
            @RequestAttribute Long userId,
            @RequestHeader(name = "X-Session-Id", required = false) String sessionId,
            @Valid @RequestBody CheckoutRequest request) {
        CheckoutResponse response = orderService.checkout(userId, sessionId, request);
        return ResponseEntity.ok(ApiResponse.success(response, "Order placed"));
    }

    @GetMapping("/{orderId}")
    @Operation(summary = "Get order details", description = "Returns order details by ID")
    public ResponseEntity<ApiResponse<OrderResponse>> getOrder(
            @RequestAttribute Long userId,
            @PathVariable Long orderId) {
        OrderResponse order = orderService.getOrderById(orderId, userId);
        return ResponseEntity.ok(ApiResponse.success(order));
    }

    @GetMapping
    @Operation(summary = "Get user orders", description="Returns paginated order history for the user")
    public ResponseEntity<ApiResponse<OrderListResponse>> getOrders(
            @RequestAttribute Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        OrderListResponse response = orderService.getUserOrders(userId, page, size);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/{orderId}/cancel")
    @Operation(summary = "Cancel order", description = "Cancels a pending order")
    public ResponseEntity<ApiResponse<OrderResponse>> cancelOrder(
            @RequestAttribute Long userId,
            @PathVariable Long orderId) {
        OrderResponse order = orderService.cancelOrder(orderId, userId);
        return ResponseEntity.ok(ApiResponse.success(order, "Order cancelled"));
    }

    @PutMapping("/admin/{orderId}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Update order status", description = "Updates order status (Admin only)")
    public ResponseEntity<ApiResponse<OrderResponse>> updateOrderStatus(
            @PathVariable Long orderId,
            @Valid @RequestBody OrderStatusUpdateRequest request) {
        OrderResponse order = orderService.updateOrderStatus(orderId, request);
        return ResponseEntity.ok(ApiResponse.success(order, "Order status updated"));
    }
}
