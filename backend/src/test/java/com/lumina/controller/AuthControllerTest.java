package com.lumina.controller;

import com.lumina.entity.User;
import com.lumina.entity.Role;
import com.lumina.service.AuthService;
import com.lumina.dto.auth.LoginRequest;
import com.lumina.dto.auth.RegisterRequest;
import com.lumina.dto.auth.AuthResponse;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    @Mock
    private AuthService authService;

    @InjectMocks
    private AuthController authController;

    @Test
    @DisplayName("Should return 200 on successful login")
    void login_ValidRequest_Returns200() {
        // Given
        LoginRequest request = new LoginRequest();
        request.setEmail("john@example.com");
        request.setPassword("password123");

        AuthResponse response = new AuthResponse();
        response.setAccessToken("token");
        response.setRefreshToken("refresh");
        response.setUserId(1L);
        response.setEmail("john@example.com");

        when(authService.login(request)).thenReturn(response);

        // When
        ResponseEntity<AuthResponse> result = authController.login(request);

        // Then
        assertEquals(200, result.getStatusCodeValue());
        assertNotNull(result.getBody());
        assertEquals("john@example.com", result.getBody().getEmail());
    }

    @Test
    @DisplayName("Should return 200 on successful registration")
    void register_ValidRequest_Returns200() {
        // Given
        RegisterRequest request = new RegisterRequest();
        request.setFirstName("John");
        request.setLastName("Doe");
        request.setEmail("john@example.com");
        request.setPassword("password123");

        AuthResponse response = new AuthResponse();
        response.setAccessToken("token");
        response.setRefreshToken("refresh");
        response.setUserId(1L);
        response.setEmail("john@example.com");

        when(authService.register(request)).thenReturn(response);

        // When
        ResponseEntity<AuthResponse> result = authController.register(request);

        // Then
        assertEquals(200, result.getStatusCodeValue());
        assertNotNull(result.getBody());
    }
}
