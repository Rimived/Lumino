package com.lumina.exception;

import com.lumina.dto.auth.AuthResponse;
import jakarta.validation.ConstraintViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ApiException.class)
    public ResponseEntity<ErrorResponse> handleApiException(ApiException ex, WebRequest request) {
        ErrorResponse error = ErrorResponse.builder()
            .success(false)
            .message(ex.getMessage())
            .statusCode(ex.getStatusCode())
            .timestamp(Instant.now().toString())
            .path(request.getDescription(false).replace("uri=", ""))
            .build();
        return ResponseEntity.status(ex.getStatusCode()).body(error);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ValidationErrorResponse> handleValidationException(
            MethodArgumentNotValidException ex, WebRequest request) {

        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach(error -> {
            String fieldName = ((FieldError) error).getField();
            String message = error.getDefaultMessage();
            errors.put(fieldName, message);
        });

        ValidationErrorResponse error = ValidationErrorResponse.builder()
            .success(false)
            .message("Validation failed")
            .statusCode(HttpStatus.BAD_REQUEST.value())
            .timestamp(Instant.now().toString())
            .path(request.getDescription(false).replace("uri=", ""))
            .errors(errors)
            .build();
        return ResponseEntity.badRequest().body(error);
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ErrorResponse> handleConstraintViolation(ConstraintViolationException ex, WebRequest request) {
        ErrorResponse error = ErrorResponse.builder()
            .success(false)
            .message(ex.getMessage())
            .statusCode(HttpStatus.BAD_REQUEST.value())
            .timestamp(Instant.now().toString())
            .path(request.getDescription(false).replace("uri=", ""))
            .build();
        return ResponseEntity.badRequest().body(error);
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ErrorResponse> handleBadCredentials(BadCredentialsException ex, WebRequest request) {
        ErrorResponse error = ErrorResponse.builder()
            .success(false)
            .message("Invalid email or password")
            .statusCode(HttpStatus.UNAUTHORIZED.value())
            .timestamp(Instant.now().toString())
            .path(request.getDescription(false).replace("uri=", ""))
            .build();
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
    }

    @ExceptionHandler(UsernameNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleUsernameNotFound(UsernameNotFoundException ex, WebRequest request) {
        ErrorResponse error = ErrorResponse.builder()
            .success(false)
            .message(ex.getMessage())
            .statusCode(HttpStatus.NOT_FOUND.value())
            .timestamp(Instant.now().toString())
            .path(request.getDescription(false).replace("uri=", ""))
            .build();
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGenericException(Exception ex, WebRequest request) {
        ErrorResponse error = ErrorResponse.builder()
            .success(false)
            .message("Internal server error: " + ex.getMessage())
            .statusCode(HttpStatus.INTERNAL_SERVER_ERROR.value())
            .timestamp(Instant.now().toString())
            .path(request.getDescription(false).replace("uri=", ""))
            .build();
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
    }
}

@lombok.Data
@lombok.Builder
@lombok.NoArgsConstructor
@lombok.AllArgsConstructor
class ErrorResponse {
    private boolean success;
    private String message;
    private int statusCode;
    private String timestamp;
    private String path;
}

@lombok.Data
@lombok.Builder
@lombok.NoArgsConstructor
@lombok.AllArgsConstructor
class ValidationErrorResponse extends ErrorResponse {
    private Map<String, String> errors;
}
