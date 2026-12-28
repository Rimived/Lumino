package com.lumina.repository;

import com.lumina.entity.Product;
import com.lumina.entity.Review;
import com.lumina.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    Page<Review> findByProductAndIsApprovedTrue(Product product, Pageable pageable);
    List<Review> findByUser(User user);
    Optional<Review> findByProductAndUser(Product product, User user);
    Double findAverageRatingByProduct(Product product);
}
