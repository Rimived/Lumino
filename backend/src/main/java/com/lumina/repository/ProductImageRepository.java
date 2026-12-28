package com.lumina.repository;

import com.lumina.entity.ProductImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductImageRepository extends JpaRepository<ProductImage, Long> {
    List<ProductImage> findByProductOrderBySortOrderAsc(Product product);
    List<ProductImage> findByProductAndIsPrimaryTrue(Product product);
}
