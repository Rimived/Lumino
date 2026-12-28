package com.lumina.repository;

import com.lumina.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    Optional<Product> findBySlug(String slug);
    boolean existsBySku(String sku);
    boolean existsBySlug(String slug);

    List<Product> findByIsActiveTrueAndIsFeaturedTrueOrderByCreatedAtDesc();

    List<Product> findByIsActiveTrueAndIsBestsellerTrueOrderByCreatedAtDesc();

    List<Product> findByIsActiveTrueAndIsNewArrivalTrueOrderByCreatedAtDesc();

    Page<Product> findByIsActiveTrueAndCategoryId(Long categoryId, Pageable pageable);

    Page<Product> findByIsActiveTrueAndBrandId(Long brandId, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.isActive = true AND (LOWER(p.name) LIKE %:keyword% OR LOWER(p.description) LIKE %:keyword%)")
    Page<Product> searchByKeyword(String keyword, Pageable pageable);
}
