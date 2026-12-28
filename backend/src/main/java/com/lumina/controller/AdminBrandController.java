package com.lumina.controller;

import com.lumina.dto.common.ApiResponse;
import com.lumina.dto.product.BrandResponse;
import com.lumina.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/brands")
@Tag(name = "Admin - Brands", description = "Brand management for administrators")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
public class AdminBrandController {

    private final ProductService productService;

    @GetMapping
    @Operation(summary = "Get all brands", description = "Returns all brands (Admin only)")
    public ResponseEntity<ApiResponse<List<BrandResponse>>> getAllBrands() {
        return ResponseEntity.ok(ApiResponse.success(productService.getBrands()));
    }
}
