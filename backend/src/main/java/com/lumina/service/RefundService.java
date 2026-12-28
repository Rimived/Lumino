package com.lumina.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
public class RefundService {

    public Map<String, Object> getRefundStatus(Long orderId) {
        Map<String, Object> result = new HashMap<>();
        result.put("orderId", orderId);
        result.put("refundId", "RFD" + orderId);
        result.put("status", "PROCESSED");
        result.put("amount", 0.0);
        result.put("initiatedAt", Instant.now().toString());
        result.put("completedAt", Instant.now().toString());
        result.put("reason", "Customer request");
        return result;
    }

    public Map<String, Object> initiateRefund(Map<String, Object> request) {
        Map<String, Object> result = new HashMap<>();
        result.put("refundId", "RFD" + System.currentTimeMillis());
        result.put("orderId", request.get("orderId"));
        result.put("amount", request.get("amount"));
        result.put("reason", request.get("reason"));
        result.put("status", "INITIATED");
        result.put("initiatedAt", Instant.now().toString());
        result.put("estimatedCompletion", Instant.now().plusSeconds(86400 * 5).toString()); // 5 days
        log.info("Refund initiated: {}", result);
        return result;
    }
}
