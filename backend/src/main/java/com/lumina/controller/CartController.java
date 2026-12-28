package com.lumina.controller;

import com.lumina.dto.cart.*;
import com.lumina.dto.common.ApiResponse;
import com.lumina.service.CartService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/cart")
@Tag(name = "Shopping Cart", description = "Shopping cart management")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
public class CartController {

    private final CartService cartService;

    @GetMapping
    @Operation(summary = "Get cart", description = "Returns the user's shopping cart")
    public ResponseEntity<ApiResponse<CartResponse>> getCart(
            @RequestAttribute(required = false) Long userId,
            @RequestHeader(name = "X-Session-Id", required = false) String sessionId) {
        CartResponse cart = cartService.getCart(userId, sessionId);
        return ResponseEntity.ok(ApiResponse.success(cart));
    }

    @PostMapping("/add")
    @Operation(summary = "Add item to cart", description = "Adds a product to the shopping cart")
    public ResponseEntity<ApiResponse<CartResponse>> addToCart(
            @RequestAttribute(required = false) Long userId,
            @RequestHeader(name = "X-Session-Id", required = false) String sessionId,
            @Valid @RequestBody AddToCartRequest request) {
        CartResponse cart = cartService.addToCart(userId, sessionId, request);
        return ResponseEntity.ok(ApiResponse.success(cart, "Item added to cart"));
    }

    @PutMapping("/items/{itemId}")
    @Operation(summary = "Update cart item quantity", description = "Updates the quantity of a cart item")
    public ResponseEntity<ApiResponse<CartResponse>> updateCartItem(
            @RequestAttribute(required = false) Long userId,
            @RequestHeader(name = "X-Session-Id", required = false) String sessionId,
            @PathVariable Long itemId,
            @Valid @RequestBody UpdateCartItemRequest request) {
        CartResponse cart = cartService.updateCartItem(userId, sessionId, itemId, request);
        return ResponseEntity.ok(ApiResponse.success(cart, "Cart item updated"));
    }

    @DeleteMapping("/items/{itemId}")
    @Operation(summary = "Remove item from cart", description = "Removes a product from the shopping cart")
    public ResponseEntity<ApiResponse<CartResponse>> removeFromCart(
            @RequestAttribute(required = false) Long userId,
            @RequestHeader(name = "X-Session-Id", required = false) String sessionId,
            @PathVariable Long itemId) {
        CartResponse cart = cartService.removeFromCart(userId, sessionId, itemId);
        return ResponseEntity.ok(ApiResponse.success(cart, "Item removed from cart"));
    }

    @DeleteMapping
    @Operation(summary = "Clear cart", description = "Removes all items from the shopping cart")
    public ResponseEntity<ApiResponse<Void>> clearCart(
            @RequestAttribute(required = false) Long userId,
            @RequestHeader(name = "X-Session-Id", required = false) String sessionId) {
        cartService.clearCart(userId, sessionId);
        return ResponseEntity.ok(ApiResponse.success(null, "Cart cleared"));
    }
}
