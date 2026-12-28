package com.lumina.repository;

import com.lumina.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    boolean existsByPhone(String phone);

    @Query("SELECT u FROM User u WHERE (LOWER(u.firstName) LIKE %?1% OR LOWER(u.lastName) LIKE %?1% OR LOWER(u.email) LIKE %?1%)")
    Page<User> searchUsers(String keyword, Pageable pageable);
}
