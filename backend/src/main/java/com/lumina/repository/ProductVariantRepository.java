package com.lumina.repository;

import com.lumina.entity.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {
    List<ProductVariant> findByProductAndIsActiveTrue(Product product);
    List<ProductVariant> findByProductId(Long productId);
}
