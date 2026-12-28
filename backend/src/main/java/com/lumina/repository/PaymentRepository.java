package com.lumina.repository;

import com.lumina.entity.Order;
import com.lumina.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByTransactionId(String transactionId);
    Optional<Payment> findByOrderId(Long orderId);
    List<Payment> findByOrder(Order order);

    @Query("SELECT SUM(p.amount) FROM Payment p WHERE p.status = ?1 AND p.createdAt > ?2")
    BigDecimal sumByStatusAndCreatedAtAfter(Payment.PaymentStatus status, Instant after);
}
