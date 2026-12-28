package com.lumina.controller;

import com.lumina.dto.common.ApiResponse;
import com.lumina.service.RefundService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/refunds")
@Tag(name = "Refunds", description = "Refund processing and management")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
public class RefundController {

    private final RefundService refundService;

    @GetMapping("/{orderId}")
    @Operation(summary = "Get refund status", description = "Returns refund status for an order")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRefundStatus(@PathVariable Long orderId) {
        Map<String, Object> result = refundService.getRefundStatus(orderId);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @PostMapping
    @Operation(summary = "Initiate refund", description = "Initiates a refund for an order")
    public ResponseEntity<ApiResponse<Map<String, Object>>> initiateRefund(@RequestBody Map<String, Object> request) {
        Map<String, Object> result = refundService.initiateRefund(request);
        return ResponseEntity.ok(ApiResponse.success(result, "Refund initiated"));
    }
}
