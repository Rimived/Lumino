package com.lumina.controller;

import com.lumina.dto.common.ApiResponse;
import com.lumina.repository.InventoryRepository;
import com.lumina.repository.OrderRepository;
import com.lumina.repository.PaymentRepository;
import com.lumina.repository.ProductRepository;
import com.lumina.repository.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/dashboard")
@Tag(name = "Admin - Dashboard", description = "Dashboard analytics and overview")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
public class DashboardController {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;
    private final PaymentRepository paymentRepository;

    @GetMapping("/overview")
    @Operation(summary = "Get dashboard overview", description = "Returns key metrics for admin dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getOverview() {
        Map<String, Object> metrics = new HashMap<>();
        Instant now = Instant.now();
        Instant thirtyDaysAgo = now.minus(30, ChronoUnit.DAYS);

        Long totalOrders = orderRepository.count();
        Long totalCustomers = userRepository.count();
        Long totalProducts = productRepository.count();
        Long pendingOrders = orderRepository.countByStatus(com.lumina.entity.Order.OrderStatus.PENDING);
        Long lowStockAlerts = inventoryRepository.countByQuantityLessThanEqual(10);

        BigDecimal totalRevenue = paymentRepository.sumByStatusAndCreatedAtAfter(
            com.lumina.entity.Payment.PaymentStatus.PAID, thirtyDaysAgo);
        if (totalRevenue == null) {
            totalRevenue = BigDecimal.ZERO;
        }

        metrics.put("totalRevenue", totalRevenue);
        metrics.put("totalOrders", totalOrders);
        metrics.put("totalCustomers", totalCustomers);
        metrics.put("totalProducts", totalProducts);
        metrics.put("pendingOrders", pendingOrders);
        metrics.put("lowStockAlerts", lowStockAlerts);
        return ResponseEntity.ok(ApiResponse.success(metrics));
    }

    @GetMapping("/sales")
    @Operation(summary = "Get sales analytics", description = "Returns sales data for charts")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSalesAnalytics(
            @RequestParam(required = false) String period) {
        String effectivePeriod = period != null ? period : "30d";
        Map<String, Object> data = new HashMap<>();
        data.put("period", effectivePeriod);
        data.put("sales", List.of());
        data.put("orders", List.of());
        return ResponseEntity.ok(ApiResponse.success(data));
    }

    @GetMapping("/best-selling")
    @Operation(summary = "Get best-selling products", description = "Returns top selling products")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getBestSellingProducts() {
        Map<String, Object> data = new HashMap<>();
        data.put("products", List.of());
        return ResponseEntity.ok(ApiResponse.success(data));
    }
}
