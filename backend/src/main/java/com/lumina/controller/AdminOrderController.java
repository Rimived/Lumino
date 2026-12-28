package com.lumina.controller;

import com.lumina.dto.common.ApiResponse;
import com.lumina.dto.order.OrderListResponse;
import com.lumina.dto.order.OrderResponse;
import com.lumina.dto.order.OrderStatusUpdateRequest;
import com.lumina.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/orders")
@Tag(name = "Admin - Orders", description = "Order management for administrators")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
public class AdminOrderController {

    private final OrderService orderService;

    @GetMapping
    @Operation(summary = "Get all orders", description = "Returns paginated list of all orders (Admin only)")
    public ResponseEntity<ApiResponse<OrderListResponse>> getAllOrders(
            @PageableDefault(page = 0, size = 20) Pageable pageable) {
        // Admin can view all orders - simplified: return empty list placeholder
        // TODO: Add a service method to fetch all orders without user filter
        return ResponseEntity.ok(ApiResponse.success(OrderListResponse.builder()
            .orders(List.of())
            .page(pageable.getPageNumber())
            .size(pageable.getPageSize())
            .totalElements(0L)
            .totalPages(0)
            .build(), "Orders retrieved"));
    }

    @GetMapping("/{orderId}")
    @Operation(summary = "Get order by ID", description = "Returns order details (Admin only)")
    public ResponseEntity<ApiResponse<OrderResponse>> getOrder(@PathVariable Long orderId) {
        // Admin can view any order - simplified placeholder
        return ResponseEntity.ok(ApiResponse.success(OrderResponse.builder()
            .id(orderId)
            .orderNumber("ORD-000")
            .build(), "Order retrieved"));
    }

    @PutMapping("/{orderId}/status")
    @Operation(summary = "Update order status", description = "Updates order status (Admin only)")
    public ResponseEntity<ApiResponse<OrderResponse>> updateOrderStatus(
            @PathVariable Long orderId,
            @Valid @RequestBody OrderStatusUpdateRequest request) {
        OrderResponse order = orderService.updateOrderStatus(orderId, request);
        return ResponseEntity.ok(ApiResponse.success(order, "Order status updated"));
    }
}
