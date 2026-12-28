package com.lumina.service;

import com.lumina.dto.coupon.CouponRequest;
import com.lumina.dto.coupon.CouponResponse;
import com.lumina.entity.Coupon;
import com.lumina.exception.ApiException;
import com.lumina.repository.CouponRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class CouponService {

    private final CouponRepository couponRepository;

    @Transactional(readOnly = true)
    public List<CouponResponse> getAllCoupons(Integer page, Integer size) {
        PageRequest pageable = PageRequest.of(page != null ? page : 0, size != null ? size : 20,
            Sort.by("createdAt").descending());
        Page<Coupon> couponPage = couponRepository.findAll(pageable);
        return couponPage.getContent().stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CouponResponse getCouponByCode(String code) {
        Coupon coupon = couponRepository.findByCode(code)
            .orElseThrow(() -> new ApiException("Coupon not found", 404));
        return toResponse(coupon);
    }

    @Transactional
    public CouponResponse createCoupon(CouponRequest request) {
        if (couponRepository.existsByCode(request.getCode())) {
            throw new ApiException("Coupon code already exists", 400);
        }

        Coupon coupon = Coupon.builder()
            .code(request.getCode().toUpperCase())
            .type(Coupon.CouponType.valueOf(request.getType()))
            .value(request.getValue())
            .minOrderValue(request.getMinOrderValue())
            .maxDiscount(request.getMaxDiscount())
            .usageLimit(request.getUsageLimit())
            .startsAt(request.getStartsAt())
            .expiresAt(request.getExpiresAt())
            .isActive(request.getIsActive() != null ? request.getIsActive() : true)
            .build();

        coupon = couponRepository.save(coupon);
        log.info("Coupon created: {}", coupon.getCode());
        return toResponse(coupon);
    }

    @Transactional
    public CouponResponse updateCoupon(Long id, CouponRequest request) {
        Coupon coupon = couponRepository.findById(id)
            .orElseThrow(() -> new ApiException("Coupon not found", 404));

        coupon.setCode(request.getCode().toUpperCase());
        coupon.setType(Coupon.CouponType.valueOf(request.getType()));
        coupon.setValue(request.getValue());
        coupon.setMinOrderValue(request.getMinOrderValue());
        coupon.setMaxDiscount(request.getMaxDiscount());
        coupon.setUsageLimit(request.getUsageLimit());
        coupon.setStartsAt(request.getStartsAt());
        coupon.setExpiresAt(request.getExpiresAt());
        coupon.setIsActive(request.getIsActive() != null ? request.getIsActive() : true);

        coupon = couponRepository.save(coupon);
        log.info("Coupon updated: {}", coupon.getCode());
        return toResponse(coupon);
    }

    @Transactional
    public void deleteCoupon(Long id) {
        Coupon coupon = couponRepository.findById(id)
            .orElseThrow(() -> new ApiException("Coupon not found", 404));
        couponRepository.delete(coupon);
        log.info("Coupon deleted: {}", coupon.getCode());
    }

    @Transactional(readOnly = true)
    public CouponResponse validateCoupon(String code, BigDecimal orderAmount) {
        Coupon coupon = couponRepository.findByCode(code)
            .orElseThrow(() -> new ApiException("Invalid coupon code", 400));

        Instant now = Instant.now();
        if (!coupon.getIsActive()) {
            throw new ApiException("Coupon is not active", 400);
        }
        if (coupon.getStartsAt().isAfter(now)) {
            throw new ApiException("Coupon is not yet active", 400);
        }
        if (coupon.getExpiresAt().isBefore(now)) {
            throw new ApiException("Coupon has expired", 400);
        }
        if (coupon.getUsageLimit() != null && coupon.getUsedCount() >= coupon.getUsageLimit()) {
            throw new ApiException("Coupon usage limit reached", 400);
        }
        if (coupon.getMinOrderValue() != null && orderAmount.compareTo(coupon.getMinOrderValue()) < 0) {
            throw new ApiException("Minimum order value of " + coupon.getMinOrderValue() + " required", 400);
        }

        BigDecimal discount = BigDecimal.ZERO;
        if (coupon.getType() == Coupon.CouponType.PERCENTAGE) {
            discount = orderAmount.multiply(coupon.getValue()).divide(BigDecimal.valueOf(100));
            if (coupon.getMaxDiscount() != null && discount.compareTo(coupon.getMaxDiscount()) > 0) {
                discount = coupon.getMaxDiscount();
            }
        } else {
            discount = coupon.getValue();
        }

        return CouponResponse.builder()
            .id(coupon.getId())
            .code(coupon.getCode())
            .type(coupon.getType().name())
            .value(coupon.getValue())
            .discountAmount(discount)
            .minOrderValue(coupon.getMinOrderValue())
            .maxDiscount(coupon.getMaxDiscount())
            .isActive(coupon.getIsActive())
            .build();
    }

    private CouponResponse toResponse(Coupon coupon) {
        return CouponResponse.builder()
            .id(coupon.getId())
            .code(coupon.getCode())
            .type(coupon.getType().name())
            .value(coupon.getValue())
            .minOrderValue(coupon.getMinOrderValue())
            .maxDiscount(coupon.getMaxDiscount())
            .usageLimit(coupon.getUsageLimit())
            .usedCount(coupon.getUsedCount())
            .startsAt(coupon.getStartsAt())
            .expiresAt(coupon.getExpiresAt())
            .isActive(coupon.getIsActive())
            .createdAt(coupon.getCreatedAt())
            .updatedAt(coupon.getUpdatedAt())
            .build();
    }
}
