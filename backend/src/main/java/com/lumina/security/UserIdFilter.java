package com.lumina.security;

import com.lumina.entity.User;
import com.lumina.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class UserIdFilter extends OncePerRequestFilter {

    private final UserRepository userRepository;

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
                                    @NonNull HttpServletResponse response,
                                    @NonNull FilterChain filterChain)
            throws ServletException, IOException {

        var authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication != null && authentication.isAuthenticated()
            && authentication.getPrincipal() instanceof org.springframework.security.core.userdetails.UserDetails) {

            String email = ((org.springframework.security.core.userdetails.UserDetails) authentication.getPrincipal()).getUsername();

            try {
                User user = userRepository.findByEmail(email).orElse(null);
                if (user != null) {
                    request.setAttribute("userId", user.getId());
                    request.setAttribute("userEmail", user.getEmail());
                }
            } catch (Exception e) {
                // Continue without setting attribute
            }
        }

        filterChain.doFilter(request, response);
    }
}
