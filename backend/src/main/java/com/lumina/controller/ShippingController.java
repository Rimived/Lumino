package com.lumina.controller;

import com.lumina.dto.common.ApiResponse;
import com.lumina.dto.shipping.ShippingMethodDto;
import com.lumina.dto.shipping.TrackingInfoDto;
import com.lumina.service.ShippingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/shipping")
@Tag(name = "Shipping", description = "Shipping management and tracking")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
public class ShippingController {

    private final ShippingService shippingService;

    @GetMapping("/methods")
    @Operation(summary = "Get shipping methods", description = "Returns available shipping methods")
    public ResponseEntity<ApiResponse<List<ShippingMethodDto>>> getShippingMethods() {
        return ResponseEntity.ok(ApiResponse.success(shippingService.getShippingMethods()));
    }

    @GetMapping("/check-pincode")
    @Operation(summary = "Check pincode serviceability", description = "Checks if delivery is available for a pincode")
    public ResponseEntity<ApiResponse<Map<String, Object>>> checkPincode(
            @RequestParam String pincode,
            @RequestParam(required = false) Long productId) {
        Map<String, Object> result = shippingService.checkPincode(pincode, productId);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @GetMapping("/track/{orderId}")
    @Operation(summary = "Get tracking info", description = "Returns shipping tracking information for an order")
    public ResponseEntity<ApiResponse<TrackingInfoDto>> getTrackingInfo(@PathVariable Long orderId) {
        TrackingInfoDto tracking = shippingService.getTrackingInfo(orderId);
        return ResponseEntity.ok(ApiResponse.success(tracking));
    }

    @PostMapping("/label/{orderId}")
    @Operation(summary = "Generate shipping label", description = "Generates a shipping label for an order")
    public ResponseEntity<ApiResponse<Map<String, Object>>> generateLabel(@PathVariable Long orderId) {
        Map<String, Object> result = shippingService.generateLabel(orderId);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @PostMapping("/pickup")
    @Operation(summary = "Schedule pickup", description = "Schedules a pickup for an order")
    public ResponseEntity<ApiResponse<Map<String, Object>>> schedulePickup(@RequestBody Map<String, Object> request) {
        Map<String, Object> result = shippingService.schedulePickup(request);
        return ResponseEntity.ok(ApiResponse.success(result));
    }
}
