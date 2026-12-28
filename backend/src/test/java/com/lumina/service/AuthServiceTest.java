package com.lumina.service;

import com.lumina.entity.User;
import com.lumina.entity.Role;
import com.lumina.repository.UserRepository;
import com.lumina.repository.RoleRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.BeforeEach;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.junit.jupiter.api.extension.ExtendWith;

import java.util.Optional;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private RoleRepository roleRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AuthService authService;

    private User testUser;
    private Role customerRole;

    @BeforeEach
    void setUp() {
        customerRole = new Role();
        customerRole.setId(1L);
        customerRole.setName(Role.RoleName.CUSTOMER);
        customerRole.setDescription("Customer role");

        testUser = new User();
        testUser.setId(1L);
        testUser.setFirstName("John");
        testUser.setLastName("Doe");
        testUser.setEmail("john@example.com");
        testUser.setPassword("encodedPassword");
        testUser.setRoles(Set.of(customerRole));
    }

    @Test
    @DisplayName("Should register new user successfully")
    void register_NewUser_ReturnsAuthResponse() {
        // Given
        when(userRepository.existsByEmail("john@example.com")).thenReturn(false);
        when(userRepository.existsByPhone("1234567890")).thenReturn(false);
        when(roleRepository.findByName(Role.RoleName.CUSTOMER)).thenReturn(Optional.of(customerRole));
        when(passwordEncoder.encode("password123")).thenReturn("encodedPassword");
        when(userRepository.save(any(User.class))).thenReturn(testUser);

        // When
        com.lumina.dto.auth.RegisterRequest request = new com.lumina.dto.auth.RegisterRequest();
        request.setFirstName("John");
        request.setLastName("Doe");
        request.setEmail("john@example.com");
        request.setPassword("password123");
        request.setPhone("1234567890");

        com.lumina.dto.auth.AuthResponse response = authService.register(request);

        // Then
        assertNotNull(response);
        assertEquals("john@example.com", response.getEmail());
        assertEquals("John Doe", response.getFullName());
        verify(userRepository).save(any(User.class));
    }

    @Test
    @DisplayName("Should throw exception when email already registered")
    void register_ExistingEmail_ThrowsException() {
        // Given
        when(userRepository.existsByEmail("john@example.com")).thenReturn(true);

        // When
        com.lumina.dto.auth.RegisterRequest request = new com.lumina.dto.auth.RegisterRequest();
        request.setEmail("john@example.com");

        // Then
        assertThrows(com.lumina.exception.ApiException.class, () -> authService.register(request));
    }

    @Test
    @DisplayName("Should authenticate user with valid credentials")
    void login_ValidCredentials_ReturnsAuthResponse() {
        // Given
        when(userRepository.findByEmail("john@example.com")).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches("password123", "encodedPassword")).thenReturn(true);

        com.lumina.dto.auth.LoginRequest request = new com.lumina.dto.auth.LoginRequest();
        request.setEmail("john@example.com");
        request.setPassword("password123");

        // When
        com.lumina.dto.auth.AuthResponse response = authService.login(request);

        // Then
        assertNotNull(response);
        assertEquals("john@example.com", response.getEmail());
    }

    @Test
    @DisplayName("Should throw exception when password is incorrect")
    void login_InvalidPassword_ThrowsException() {
        // Given
        when(userRepository.findByEmail("john@example.com")).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches("wrongPassword", "encodedPassword")).thenReturn(false);

        com.lumina.dto.auth.LoginRequest request = new com.lumina.dto.auth.LoginRequest();
        request.setEmail("john@example.com");
        request.setPassword("wrongPassword");

        // Then
        assertThrows(com.lumina.exception.ApiException.class, () -> authService.login(request));
    }
}
