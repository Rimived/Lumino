package com.lumina.dto.user;

import com.lumina.entity.Address;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileResponse {
    private Long id;
    private String firstName;
    private String lastName;
    private String fullName;
    private String email;
    private String phone;
    private boolean emailVerified;
    private boolean isActive;
    private List<String> roles;
    private Instant createdAt;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserUpdateRequest {
    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @Size(min = 10, max = 20, message = "Invalid phone number")
    private String phone;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PasswordChangeRequest {
    @NotBlank(message = "Current password is required")
    private String currentPassword;

    @NotBlank(message = "New password is required")
    @Size(min = 6, message = "New password must be at least 6 characters")
    private String newPassword;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AddressRequest {
    @NotNull(message = "Address type is required")
    private Address.AddressType type;

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    @NotBlank(message = "Street is required")
    private String street;

    private String apartment;

    @NotBlank(message = "City is required")
    private String city;

    @NotBlank(message = "State is required")
    private String state;

    @NotBlank(message = "Postal code is required")
    private String postalCode;

    @NotBlank(message = "Country is required")
    private String country;

    @Size(min = 10, max = 20, message = "Invalid phone number")
    private String phone;

    private boolean isDefault;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AddressResponse {
    private Long id;
    private Address.AddressType type;
    private String firstName;
    private String lastName;
    private String fullName;
    private String street;
    private String apartment;
    private String city;
    private String state;
    private String postalCode;
    private String country;
    private String phone;
    private boolean isDefault;
    private Instant createdAt;

    public static AddressResponse fromEntity(Address address) {
        return AddressResponse.builder()
            .id(address.getId())
            .type(address.getType())
            .firstName(address.getFirstName())
            .lastName(address.getLastName())
            .fullName(address.getFirstName() + " " + address.getLastName())
            .street(address.getStreet())
            .apartment(address.getApartment())
            .city(address.getCity())
            .state(address.getState())
            .postalCode(address.getPostalCode())
            .country(address.getCountry())
            .phone(address.getPhone())
            .isDefault(address.getIsDefault())
            .createdAt(address.getCreatedAt())
            .build();
    }
}
