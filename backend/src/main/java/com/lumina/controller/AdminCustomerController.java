package com.lumina.controller;

import com.lumina.dto.common.ApiResponse;
import com.lumina.dto.user.UserProfileResponse;
import com.lumina.entity.User;
import com.lumina.mapper.UserMapper;
import com.lumina.repository.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/customers")
@Tag(name = "Admin - Customers", description = "Customer management for administrators")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
public class AdminCustomerController {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    @GetMapping
    @Operation(summary = "Get all customers", description = "Returns paginated list of customers (Admin only)")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCustomers(
            @Parameter(description = "Search keyword") @RequestParam(required = false) String search,
            @PageableDefault(page = 0, size = 20) org.springframework.data.domain.Pageable pageable) {
        Page<User> customerPage;
        if (search != null && !search.isEmpty()) {
            customerPage = userRepository.searchUsers(search, pageable);
        } else {
            customerPage = userRepository.findAll(pageable);
        }

        List<UserProfileResponse> customers = customerPage.getContent().stream()
            .map(userMapper::toProfileResponse)
            .toList();

        Map<String, Object> data = new HashMap<>();
        data.put("customers", customers);
        data.put("page", customerPage.getNumber());
        data.put("size", customerPage.getSize());
        data.put("totalElements", customerPage.getTotalElements());
        data.put("totalPages", customerPage.getTotalPages());
        return ResponseEntity.ok(ApiResponse.success(data));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get customer by ID", description = "Returns customer details (Admin only)")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getCustomer(@PathVariable Long id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new com.lumina.exception.ApiException("Customer not found", 404));
        return ResponseEntity.ok(ApiResponse.success(userMapper.toProfileResponse(user)));
    }

    @PutMapping("/{id}/status")
    @Operation(summary = "Update customer status", description = "Activates or deactivates a customer (Admin only)")
    public ResponseEntity<ApiResponse<UserProfileResponse>> updateCustomerStatus(
            @PathVariable Long id,
            @RequestBody Map<String, Object> request) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new com.lumina.exception.ApiException("Customer not found", 404));
        Boolean isActive = (Boolean) request.get("isActive");
        if (isActive != null) {
            user.setIsActive(isActive);
        }
        user = userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success(userMapper.toProfileResponse(user), "Customer status updated"));
    }
}
