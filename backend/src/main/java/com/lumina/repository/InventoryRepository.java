package com.lumina.repository;

import com.lumina.entity.Inventory;
import com.lumina.entity.Product;
import com.lumina.entity.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface InventoryRepository extends JpaRepository<Inventory, Long> {
    Optional<Inventory> findByProductAndVariant(Product product, ProductVariant variant);
    List<Inventory> findByReorderLevelGreaterThanEqualQuantity();
}
