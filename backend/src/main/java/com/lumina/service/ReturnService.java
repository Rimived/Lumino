package com.lumina.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
public class ReturnService {

    public Map<String, Object> createReturnRequest(Map<String, Object> request) {
        Map<String, Object> result = new HashMap<>();
        result.put("returnId", "RET" + System.currentTimeMillis());
        result.put("orderId", request.get("orderId"));
        result.put("orderItemId", request.get("orderItemId"));
        result.put("reason", request.get("reason"));
        result.put("description", request.get("description"));
        result.put("status", "PENDING");
        result.put("createdAt", Instant.now().toString());
        log.info("Return request created: {}", result);
        return result;
    }

    public List<Map<String, Object>> getReturnRequests() {
        List<Map<String, Object>> returns = new ArrayList<>();
        Map<String, Object> ret1 = new HashMap<>();
        ret1.put("returnId", "RET001");
        ret1.put("orderId", 1001);
        ret1.put("reason", "Defective product");
        ret1.put("status", "PENDING");
        ret1.put("createdAt", "2026-12-19T10:00:00Z");
        returns.add(ret1);

        Map<String, Object> ret2 = new HashMap<>();
        ret2.put("returnId", "RET002");
        ret2.put("orderId", 1002);
        ret2.put("reason", "Wrong size");
        ret2.put("status", "APPROVED");
        ret2.put("createdAt", "2026-12-18T14:30:00Z");
        returns.add(ret2);
        return returns;
    }

    public void cancelReturnRequest(Long returnId) {
        log.info("Return request cancelled: {}", returnId);
    }
}
