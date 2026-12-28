package com.lumina.controller;

import com.lumina.dto.common.ApiResponse;
import com.lumina.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/payments")
@Tag(name = "Payments", description = "Payment processing and verification")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/razorpay/create/{orderId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Create Razorpay order", description = "Creates a Razorpay order for payment")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createRazorpayOrder(
            @RequestAttribute Long userId,
            @PathVariable Long orderId) {
        Map<String, Object> response = paymentService.createRazorpayOrder(orderId);
        return ResponseEntity.ok(ApiResponse.success(response, "Razorpay order created"));
    }

    @PostMapping("/razorpay/verify")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Verify Razorpay payment", description = "Verifies payment signature after Razorpay checkout")
    public ResponseEntity<ApiResponse<Map<String, Object>>> verifyPayment(
            @RequestParam String razorpayOrderId,
            @RequestParam String razorpayPaymentId,
            @RequestParam String razorpaySignature) {
        paymentService.verifyRazorpayPayment(razorpayOrderId, razorpayPaymentId, razorpaySignature);
        return ResponseEntity.ok(ApiResponse.success(Map.of("success", true), "Payment verified successfully"));
    }

    @PostMapping("/admin/refund/{paymentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Process refund", description = "Processes a refund for a payment (Admin only)")
    public ResponseEntity<ApiResponse<Map<String, Object>>> processRefund(
            @PathVariable Long paymentId,
            @RequestParam BigDecimal amount,
            @RequestParam String reason) {
        paymentService.processRefund(paymentId, amount, reason);
        return ResponseEntity.ok(ApiResponse.success(Map.of("success", true), "Refund processed"));
    }
}
