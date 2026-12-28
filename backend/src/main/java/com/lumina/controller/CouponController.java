package com.lumina.controller;

import com.lumina.dto.common.ApiResponse;
import com.lumina.dto.coupon.CouponRequest;
import com.lumina.dto.coupon.CouponResponse;
import com.lumina.service.CouponService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/coupons")
@Tag(name = "Coupons", description = "Coupon management")
@RequiredArgsConstructor
public class CouponController {

    private final CouponService couponService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Get all coupons", description = "Returns paginated list of coupons (Admin only)")
    public ResponseEntity<ApiResponse<List<CouponResponse>>> getAllCoupons(
            @PageableDefault(page = 0, size = 20) Pageable pageable) {
        List<CouponResponse> coupons = couponService.getAllCoupons(
            pageable.getPageNumber(), pageable.getPageSize());
        return ResponseEntity.ok(ApiResponse.success(coupons));
    }

    @GetMapping("/validate/{code}")
    @Operation(summary = "Validate coupon", description = "Validates a coupon code for a given order amount")
    public ResponseEntity<ApiResponse<CouponResponse>> validateCoupon(
            @PathVariable String code,
            @RequestParam BigDecimal orderAmount) {
        CouponResponse response = couponService.validateCoupon(code, orderAmount);
        return ResponseEntity.ok(ApiResponse.success(response, "Coupon validated"));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Create coupon", description = "Creates a new coupon (Admin only)")
    public ResponseEntity<ApiResponse<CouponResponse>> createCoupon(@Valid @RequestBody CouponRequest request) {
        CouponResponse response = couponService.createCoupon(request);
        return ResponseEntity.ok(ApiResponse.success(response, "Coupon created"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Update coupon", description = "Updates an existing coupon (Admin only)")
    public ResponseEntity<ApiResponse<CouponResponse>> updateCoupon(
            @PathVariable Long id,
            @Valid @RequestBody CouponRequest request) {
        CouponResponse response = couponService.updateCoupon(id, request);
        return ResponseEntity.ok(ApiResponse.success(response, "Coupon updated"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @Operation(summary = "Delete coupon", description = "Deletes a coupon (Super Admin only)")
    public ResponseEntity<ApiResponse<Void>> deleteCoupon(@PathVariable Long id) {
        couponService.deleteCoupon(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Coupon deleted"));
    }
}
