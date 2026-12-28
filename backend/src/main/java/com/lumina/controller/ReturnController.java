package com.lumina.controller;

import com.lumina.dto.common.ApiResponse;
import com.lumina.service.ReturnService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/returns")
@Tag(name = "Returns", description = "Return and refund management")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
public class ReturnController {

    private final ReturnService returnService;

    @PostMapping
    @Operation(summary = "Create return request", description = "Creates a return request for an order item")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createReturn(@RequestBody Map<String, Object> request) {
        Map<String, Object> result = returnService.createReturnRequest(request);
        return ResponseEntity.ok(ApiResponse.success(result, "Return request created"));
    }

    @GetMapping
    @Operation(summary = "Get return requests", description = "Returns all return requests")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getReturnRequests() {
        List<Map<String, Object>> returns = returnService.getReturnRequests();
        return ResponseEntity.ok(ApiResponse.success(returns));
    }

    @DeleteMapping("/{returnId}")
    @Operation(summary = "Cancel return request", description = "Cancels a return request")
    public ResponseEntity<ApiResponse<Map<String, Object>>> cancelReturn(@PathVariable Long returnId) {
        returnService.cancelReturnRequest(returnId);
        return ResponseEntity.ok(ApiResponse.success(Map.of("success", true), "Return request cancelled"));
    }
}
