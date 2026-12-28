package com.lumina.controller;

import com.lumina.dto.common.ApiResponse;
import com.lumina.entity.Order;
import com.lumina.entity.Payment;
import com.lumina.exception.ApiException;
import com.lumina.repository.OrderRepository;
import com.lumina.repository.PaymentRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/v1/payments/webhook")
@Tag(name = "Payments - Webhook", description = "Payment gateway webhooks")
@RequiredArgsConstructor
public class PaymentWebhookController {

    @Value("${razorpay.webhook-secret:}")
    private String razorpayWebhookSecret;

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;

    @PostMapping("/razorpay")
    @Operation(summary = "Razorpay webhook", description = "Receives Razorpay payment webhook events")
    public ResponseEntity<ApiResponse<Map<String, Object>>> razorpayWebhook(
            @RequestHeader(name = "X-Razorpay-Signature", required = false) String signature,
            @RequestBody Map<String, Object> payload) {

        // In production, verify the webhook signature using razorpayWebhookSecret
        // before processing the event.

        String event = (String) payload.get("event");
        Map<String, Object> payloadEntity = (Map<String, Object>) payload.get("payload");

        if (payloadEntity == null) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Invalid webhook payload"));
        }

        Map<String, Object> paymentData = (Map<String, Object>) payloadEntity.get("payment");
        if (paymentData == null) {
            return ResponseEntity.ok(ApiResponse.success(Map.of("status", "ignored"), "Event ignored"));
        }

        String razorpayPaymentId = (String) paymentData.get("id");
        String razorpayOrderId = (String) paymentData.get("order_id");

        if ("payment.captured".equals(event) || "order.paid".equals(event)) {
            Payment payment = paymentRepository.findByTransactionId(razorpayOrderId)
                .orElseThrow(() -> new ApiException("Payment not found", 404));

            payment.setStatus(Payment.PaymentStatus.PAID);
            payment.setPaidAt(java.time.Instant.now());
            paymentRepository.save(payment);

            Order order = payment.getOrder();
            order.setPaymentStatus(Order.PaymentStatus.PAID);
            order.setStatus(Order.OrderStatus.CONFIRMED);
            orderRepository.save(order);

            log.info("Razorpay webhook processed: {} for order {}", event, order.getOrderNumber());
            return ResponseEntity.ok(ApiResponse.success(Map.of("status", "processed"), "Webhook processed"));
        }

        return ResponseEntity.ok(ApiResponse.success(Map.of("status", "ignored"), "Event ignored"));
    }
}
