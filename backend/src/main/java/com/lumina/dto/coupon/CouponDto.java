package com.lumina.dto.coupon;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CouponRequest {
    @NotBlank(message = "Coupon code is required")
    @Size(max = 50, message = "Code must not exceed 50 characters")
    private String code;

    @NotNull(message = "Coupon type is required")
    private String type; // PERCENTAGE, FIXED_AMOUNT

    @NotNull(message = "Value is required")
    @DecimalMin(value = "0.0", inclusive = false, message = "Value must be greater than 0")
    private BigDecimal value;

    @DecimalMin(value = "0.0", message = "Min order value must be >= 0")
    private BigDecimal minOrderValue;

    @DecimalMin(value = "0.0", message = "Max discount must be >= 0")
    private BigDecimal maxDiscount;

    @Min(value = 1, message = "Usage limit must be >= 1")
    private Integer usageLimit;

    @NotNull(message = "Start date is required")
    private Instant startsAt;

    @NotNull(message = "Expiry date is required")
    private Instant expiresAt;

    private Boolean isActive;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CouponResponse {
    private Long id;
    private String code;
    private String type;
    private BigDecimal value;
    private BigDecimal minOrderValue;
    private BigDecimal maxDiscount;
    private BigDecimal discountAmount;
    private Integer usageLimit;
    private Integer usedCount;
    private Instant startsAt;
    private Instant expiresAt;
    private Boolean isActive;
    private Instant createdAt;
    private Instant updatedAt;
}
