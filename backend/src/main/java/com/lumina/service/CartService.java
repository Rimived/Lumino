package com.lumina.service;

import com.lumina.dto.cart.*;
import com.lumina.entity.Cart;
import com.lumina.entity.CartItem;
import com.lumina.entity.Product;
import com.lumina.entity.ProductVariant;
import com.lumina.entity.User;
import com.lumina.exception.ApiException;
import com.lumina.repository.CartItemRepository;
import com.lumina.repository.CartRepository;
import com.lumina.repository.ProductRepository;
import com.lumina.repository.ProductVariantRepository;
import com.lumina.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final UserRepository userRepository;

    @Transactional
    public CartResponse getCart(Long userId, String sessionId) {
        Cart cart = getOrCreateCart(userId, sessionId);
        return CartResponse.fromEntity(cart);
    }

    @Transactional
    public CartResponse addToCart(Long userId, String sessionId, AddToCartRequest request) {
        Cart cart = getOrCreateCart(userId, sessionId);

        Product product = productRepository.findById(request.getProductId())
            .orElseThrow(() -> new ApiException("Product not found", 404));

        if (!product.getIsActive()) {
            throw new ApiException("Product is not available", 400);
        }

        ProductVariant variant = null;
        BigDecimal unitPrice = product.getBasePrice();
        Integer stockQuantity = 0;

        if (request.getVariantId() != null) {
            variant = variantRepository.findById(request.getVariantId())
                .orElseThrow(() -> new ApiException("Product variant not found", 404));
            if (!variant.getProduct().getId().equals(product.getId())) {
                throw new ApiException("Variant does not belong to this product", 400);
            }
            unitPrice = variant.getPriceAdjustment() != null
                ? product.getBasePrice().add(variant.getPriceAdjustment())
                : product.getBasePrice();
            stockQuantity = variant.getStockQuantity();
        } else {
            stockQuantity = product.getImages() != null ? 0 : 0;
        }

        if (stockQuantity < request.getQuantity()) {
            throw new ApiException("Insufficient stock for " + product.getName(), 400);
        }

        List<CartItem> existingItems = cartItemRepository.findByCart(cart);
        CartItem existingItem = existingItems.stream()
            .filter(item -> item.getProduct().getId().equals(product.getId())
                && (variant == null ? item.getVariant() == null : item.getVariant() != null && item.getVariant().getId().equals(variant.getId())))
            .findFirst()
            .orElse(null);

        if (existingItem != null) {
            int newQuantity = existingItem.getQuantity() + request.getQuantity();
            if (stockQuantity < newQuantity) {
                throw new ApiException("Insufficient stock for " + product.getName(), 400);
            }
            existingItem.setQuantity(newQuantity);
            existingItem.setUnitPrice(unitPrice);
            cartItemRepository.save(existingItem);
        } else {
            CartItem newItem = CartItem.builder()
                .cart(cart)
                .product(product)
                .variant(variant)
                .quantity(request.getQuantity())
                .unitPrice(unitPrice)
                .discount(BigDecimal.ZERO)
                .build();
            cartItemRepository.save(newItem);
        }

        log.info("Added product {} to cart for user {}", product.getName(), userId);
        return getCart(userId, sessionId);
    }

    @Transactional
    public CartResponse updateCartItem(Long userId, String sessionId, Long cartItemId, UpdateCartItemRequest request) {
        Cart cart = getOrCreateCart(userId, sessionId);

        CartItem item = cartItemRepository.findById(cartItemId)
            .orElseThrow(() -> new ApiException("Cart item not found", 404));

        if (!item.getCart().getId().equals(cart.getId())) {
            throw new ApiException("Cart item does not belong to this cart", 403);
        }

        Integer stockQuantity = item.getVariant() != null ? item.getVariant().getStockQuantity() : 0;
        if (stockQuantity < request.getQuantity()) {
            throw new ApiException("Insufficient stock for " + item.getProduct().getName(), 400);
        }

        item.setQuantity(request.getQuantity());
        cartItemRepository.save(item);

        log.info("Updated cart item {} quantity to {}", cartItemId, request.getQuantity());
        return getCart(userId, sessionId);
    }

    @Transactional
    public CartResponse removeFromCart(Long userId, String sessionId, Long cartItemId) {
        Cart cart = getOrCreateCart(userId, sessionId);

        CartItem item = cartItemRepository.findById(cartItemId)
            .orElseThrow(() -> new ApiException("Cart item not found", 404));

        if (!item.getCart().getId().equals(cart.getId())) {
            throw new ApiException("Cart item does not belong to this cart", 403);
        }

        cartItemRepository.delete(item);
        log.info("Removed cart item {} from cart", cartItemId);
        return getCart(userId, sessionId);
    }

    @Transactional
    public void clearCart(Long userId, String sessionId) {
        Cart cart = getOrCreateCart(userId, sessionId);
        cartItemRepository.deleteByCart(cart);
        log.info("Cleared cart for user {}", userId);
    }

    private Cart getOrCreateCart(Long userId, String sessionId) {
        if (userId != null) {
            return cartRepository.findByUserId(userId)
                .map(cart -> {
                    cart.setExpiresAt(Instant.now().plusSeconds(86400 * 30));
                    return cartRepository.save(cart);
                })
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                        .orElseThrow(() -> new ApiException("User not found", 404));
                    Cart newCart = Cart.builder()
                        .user(user)
                        .expiresAt(Instant.now().plusSeconds(86400 * 30))
                        .build();
                    return cartRepository.save(newCart);
                });
        } else if (sessionId != null) {
            return cartRepository.findBySessionId(sessionId)
                .map(cart -> {
                    cart.setExpiresAt(Instant.now().plusSeconds(86400 * 7));
                    return cartRepository.save(cart);
                })
                .orElseGet(() -> {
                    Cart newCart = Cart.builder()
                        .sessionId(sessionId)
                        .expiresAt(Instant.now().plusSeconds(86400 * 7))
                        .build();
                    return cartRepository.save(newCart);
                });
        } else {
            throw new ApiException("User ID or session ID is required", 400);
        }
    }
}
