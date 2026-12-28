package com.lumina.controller;

import com.lumina.dto.common.ApiResponse;
import com.lumina.dto.user.*;
import com.lumina.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/user")
@Tag(name = "User Profile", description = "User profile and address management")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
public class UserController {

    private final UserService userService;

    @GetMapping("/profile")
    @Operation(summary = "Get user profile", description = "Returns the authenticated user's profile")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getProfile(@RequestAttribute Long userId) {
        UserProfileResponse profile = userService.getProfile(userId);
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    @PutMapping("/profile")
    @Operation(summary = "Update user profile", description = "Updates the authenticated user's profile")
    public ResponseEntity<ApiResponse<UserProfileResponse>> updateProfile(
            @RequestAttribute Long userId,
            @Valid @RequestBody UserUpdateRequest request) {
        UserProfileResponse profile = userService.updateProfile(userId, request);
        return ResponseEntity.ok(ApiResponse.success(profile, "Profile updated"));
    }

    @GetMapping("/addresses")
    @Operation(summary = "Get user addresses", description = "Returns all addresses for the authenticated user")
    public ResponseEntity<ApiResponse<List<AddressResponse>>> getAddresses(@RequestAttribute Long userId) {
        List<AddressResponse> addresses = userService.getAddresses(userId);
        return ResponseEntity.ok(ApiResponse.success(addresses));
    }

    @PostMapping("/addresses")
    @Operation(summary = "Add address", description = "Adds a new address for the authenticated user")
    public ResponseEntity<ApiResponse<AddressResponse>> addAddress(
            @RequestAttribute Long userId,
            @Valid @RequestBody AddressRequest request) {
        AddressResponse address = userService.addAddress(userId, request);
        return ResponseEntity.ok(ApiResponse.success(address, "Address added"));
    }

    @PutMapping("/addresses/{addressId}")
    @Operation(summary = "Update address", description = "Updates an existing address")
    public ResponseEntity<ApiResponse<AddressResponse>> updateAddress(
            @RequestAttribute Long userId,
            @PathVariable Long addressId,
            @Valid @RequestBody AddressRequest request) {
        AddressResponse address = userService.updateAddress(userId, addressId, request);
        return ResponseEntity.ok(ApiResponse.success(address, "Address updated"));
    }

    @DeleteMapping("/addresses/{addressId}")
    @Operation(summary = "Delete address", description = "Deletes an address")
    public ResponseEntity<ApiResponse<Void>> deleteAddress(
            @RequestAttribute Long userId,
            @PathVariable Long addressId) {
        userService.deleteAddress(userId, addressId);
        return ResponseEntity.ok(ApiResponse.success(null, "Address deleted"));
    }

    @GetMapping("/addresses/default")
    @Operation(summary = "Get default address", description = "Returns the user's default address")
    public ResponseEntity<ApiResponse<AddressResponse>> getDefaultAddress(@RequestAttribute Long userId) {
        AddressResponse address = userService.getDefaultAddress(userId);
        return ResponseEntity.ok(ApiResponse.success(address));
    }

    @PutMapping("/change-password")
    @Operation(summary = "Change password", description = "Changes the authenticated user's password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @RequestAttribute Long userId,
            @Valid @RequestBody com.lumina.dto.user.PasswordChangeRequest request) {
        userService.changePassword(userId, request);
        return ResponseEntity.ok(ApiResponse.success(null, "Password changed"));
    }
}
