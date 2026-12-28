package com.lumina.repository;

import com.lumina.entity.Coupon;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Repository
public interface CouponRepository extends JpaRepository<Coupon, Long> {
    Optional<Coupon> findByCode(String code);
    List<Coupon> findByIsActiveTrueAndStartsAtBeforeAndExpiresAtAfter(Instant now);
    boolean existsByCode(String code);
}
