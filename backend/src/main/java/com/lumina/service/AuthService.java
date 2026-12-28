package com.lumina.service;

import com.lumina.dto.auth.*;
import com.lumina.entity.Role;
import com.lumina.entity.User;
import com.lumina.exception.ApiException;
import com.lumina.mapper.UserMapper;
import com.lumina.repository.RoleRepository;
import com.lumina.repository.UserRepository;
import com.lumina.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mindrot.jbcrypt.BCrypt;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;
    private final UserMapper userMapper;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ApiException("Email already registered", 400);
        }

        if (request.getPhone() != null && userRepository.existsByPhone(request.getPhone())) {
            throw new ApiException("Phone number already registered", 400);
        }

        Role customerRole = roleRepository.findByName(Role.RoleName.CUSTOMER)
            .orElseThrow(() -> new ApiException("Default role not found", 500));

        User user = User.builder()
            .firstName(request.getFirstName())
            .lastName(request.getLastName())
            .email(request.getEmail())
            .password(passwordEncoder.encode(request.getPassword()))
            .phone(request.getPhone())
            .roles(List.of(customerRole))
            .build();

        user = userRepository.save(user);

        String accessToken = jwtUtil.generateAccessToken(
            org.springframework.security.core.userdetails.User.builder()
                .username(user.getEmail())
                .password(user.getPassword())
                .roles(user.getRoles().stream()
                    .map(r -> r.getName().name())
                    .toArray(String[]::new))
                .build()
        );

        String refreshToken = jwtUtil.generateRefreshToken(
            org.springframework.security.core.userdetails.User.builder()
                .username(user.getEmail())
                .password(user.getPassword())
                .roles(user.getRoles().stream()
                    .map(r -> r.getName().name())
                    .toArray(String[]::new))
                .build()
        );

        log.info("New user registered: {}", user.getEmail());
        return userMapper.toAuthResponse(user, accessToken, refreshToken);
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new ApiException("Invalid email or password", 401));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new ApiException("Invalid email or password", 401);
        }

        if (!user.getIsActive()) {
            throw new ApiException("Account is deactivated", 401);
        }

        org.springframework.security.core.userdetails.User userDetails =
            org.springframework.security.core.userdetails.User.builder()
                .username(user.getEmail())
                .password(user.getPassword())
                .roles(user.getRoles().stream()
                    .map(r -> r.getName().name())
                    .toArray(String[]::new))
                .build();

        String accessToken = jwtUtil.generateAccessToken(userDetails);
        String refreshToken = jwtUtil.generateRefreshToken(userDetails);

        return userMapper.toAuthResponse(user, accessToken, refreshToken);
    }

    public AuthResponse refreshToken(RefreshTokenRequest request) {
        String refreshToken = request.getRefreshToken();

        if (refreshToken == null || !jwtUtil.isRefreshToken(refreshToken)) {
            throw new ApiException("Invalid refresh token", 401);
        }

        String email = jwtUtil.extractUsername(refreshToken);
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ApiException("User not found", 404));

        org.springframework.security.core.userdetails.User userDetails =
            org.springframework.security.core.userdetails.User.builder()
                .username(user.getEmail())
                .password(user.getPassword())
                .roles(user.getRoles().stream()
                    .map(r -> r.getName().name())
                    .toArray(String[]::new))
                .build();

        String newAccessToken = jwtUtil.generateAccessToken(userDetails);
        String newRefreshToken = jwtUtil.generateRefreshToken(userDetails);

        return userMapper.toAuthResponse(user, newAccessToken, newRefreshToken);
    }

    @Transactional
    public UserProfileResponse getUserProfile(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException("User not found", 404));
        return userMapper.toProfileResponse(user);
    }

    @Transactional
    public UserProfileResponse updateUserProfile(Long userId, com.lumina.dto.user.UserUpdateRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException("User not found", 404));

        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());

        user = userRepository.save(user);
        return userMapper.toProfileResponse(user);
    }

    @Transactional
    public void changePassword(Long userId, com.lumina.dto.user.PasswordChangeRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException("User not found", 404));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new ApiException("Current password is incorrect", 400);
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }
}
