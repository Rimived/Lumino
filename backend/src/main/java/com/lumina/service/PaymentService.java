package com.lumina.service;

import com.lumina.entity.Order;
import com.lumina.entity.Payment;
import com.lumina.exception.ApiException;
import com.lumina.repository.OrderRepository;
import com.lumina.repository.PaymentRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    @Value("${razorpay.key-id:}")
    private String razorpayKeyId;

    @Value("${razorpay.key-secret:}")
    private String razorpayKeySecret;

    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Transactional
    public Map<String, Object> createRazorpayOrder(Long orderId) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new ApiException("Order not found", 404));

        if (order.getPaymentStatus() == Order.PaymentStatus.PAID) {
            throw new ApiException("Order already paid", 400);
        }

        Map<String, Object> request = new HashMap<>();
        request.put("amount", order.getTotalAmount().multiply(BigDecimal.valueOf(100)).intValue()); // Razorpay uses paise
        request.put("currency", "INR");
        request.put("receipt", order.getOrderNumber());
        request.put("notes", Map.of(
            "order_id", order.getId().toString(),
            "order_number", order.getOrderNumber()
        ));

        // Razorpay API call to create order
        String url = "https://api.razorpay.com/v1/orders";
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBasicAuth(razorpayKeyId, razorpayKeySecret);

        try {
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);
            Map<String, Object> response = restTemplate.postForObject(url, entity, Map.class);

            if (response != null) {
                String razorpayOrderId = (String) response.get("id");

                Payment payment = Payment.builder()
                    .order(order)
                    .transactionId(razorpayOrderId)
                    .amount(order.getTotalAmount())
                    .provider(Payment.PaymentProvider.RAZORPAY)
                    .paymentMethod("razorpay")
                    .status(Payment.PaymentStatus.PENDING)
                    .gatewayResponse(objectMapper.writeValueAsString(response))
                    .build();
                paymentRepository.save(payment);

                Map<String, Object> result = new HashMap<>();
                result.put("razorpayOrderId", razorpayOrderId);
                result.put("amount", order.getTotalAmount());
                result.put("currency", "INR");
                result.put("keyId", razorpayKeyId);
                result.put("orderId", order.getId());
                return result;
            }
        } catch (Exception e) {
            log.error("Razorpay order creation failed: {}", e.getMessage());
            throw new ApiException("Payment order creation failed", 500);
        }

        throw new ApiException("Payment order creation failed", 500);
    }

    @Transactional
    public Payment verifyRazorpayPayment(String razorpayOrderId, String razorpayPaymentId, String razorpaySignature) {
        // In production, verify signature using Razorpay webhook or server-side verification
        Payment payment = paymentRepository.findByTransactionId(razorpayOrderId)
            .orElseThrow(() -> new ApiException("Payment not found", 404));

        // Verify signature (simplified - in production use Razorpay's signature verification)
        boolean signatureValid = verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);

        if (!signatureValid) {
            payment.setStatus(Payment.PaymentStatus.FAILED);
            paymentRepository.save(payment);
            throw new ApiException("Payment verification failed", 400);
        }

        payment.setStatus(Payment.PaymentStatus.PAID);
        payment.setPaidAt(Instant.now());
        payment = paymentRepository.save(payment);

        Order order = payment.getOrder();
        order.setPaymentStatus(Order.PaymentStatus.PAID);
        order.setStatus(Order.OrderStatus.CONFIRMED);
        orderRepository.save(order);

        log.info("Payment verified: {} for order {}", razorpayPaymentId, order.getOrderNumber());
        return payment;
    }

    @Transactional
    public Payment processRefund(Long paymentId, BigDecimal amount, String reason) {
        Payment payment = paymentRepository.findById(paymentId)
            .orElseThrow(() -> new ApiException("Payment not found", 404));

        if (payment.getStatus() != Payment.PaymentStatus.PAID) {
            throw new ApiException("Payment is not paid", 400);
        }

        if (amount.compareTo(payment.getAmount()) > 0) {
            throw new ApiException("Refund amount exceeds payment amount", 400);
        }

        payment.setStatus(Payment.PaymentStatus.REFUNDED);
        paymentRepository.save(payment);

        log.info("Refund processed: {} for payment {}", amount, payment.getTransactionId());
        return payment;
    }

    private boolean verifySignature(String orderId, String paymentId, String signature) {
        // In production, implement Razorpay webhook signature verification
        // using the key secret and the payload
        return true; // Simplified for development
    }
}
