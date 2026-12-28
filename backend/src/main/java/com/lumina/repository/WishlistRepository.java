package com.lumina.repository;

import com.lumina.entity.User;
import com.lumina.entity.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WishlistRepository extends JpaRepository<Wishlist, Long> {
    List<Wishlist> findByUser(User user);
    Optional<Wishlist> findByUserAndProduct(User user, com.lumina.entity.Product product);
    boolean existsByUserAndProduct(User user, com.lumina.entity.Product product);
    void deleteByUserAndProduct(User user, com.lumina.entity.Product product);
}
