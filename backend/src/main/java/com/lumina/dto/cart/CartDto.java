package com.lumina.dto.cart;

import com.lumina.entity.CartItem;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CartResponse {
    private Long id;
    private List<CartItemResponse> items;
    private BigDecimal subtotal;
    private BigDecimal totalItems;
    private BigDecimal discountAmount;
    private BigDecimal finalTotal;
    private Integer itemCount;

    public static CartResponse fromEntity(com.lumina.entity.Cart cart) {
        List<CartItemResponse> itemResponses = cart.getItems().stream()
            .map(CartItemResponse::fromEntity)
            .toList();

        BigDecimal subtotal = itemResponses.stream()
            .map(CartItemResponse::getTotal)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        return CartResponse.builder()
            .id(cart.getId())
            .items(itemResponses)
            .subtotal(subtotal)
            .totalItems(BigDecimal.valueOf(itemResponses.stream()
                .mapToInt(CartItemResponse::getQuantity).sum()))
            .discountAmount(itemResponses.stream()
                .map(CartItemResponse::getDiscount)
                .reduce(BigDecimal.ZERO, BigDecimal::add))
            .finalTotal(subtotal.subtract(
                itemResponses.stream()
                    .map(CartItemResponse::getDiscount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add)))
            .itemCount(itemResponses.size())
            .build();
    }
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CartItemResponse {
    private Long id;
    private Long productId;
    private String productName;
    private String productSlug;
    private String productImageUrl;
    private Long variantId;
    private String variantName;
    private Integer quantity;
    private BigDecimal unitPrice;
    private BigDecimal discount;
    private BigDecimal total;
    private Integer stockQuantity;
    private boolean inStock;

    public static CartItemResponse fromEntity(CartItem item) {
        return CartItemResponse.builder()
            .id(item.getId())
            .productId(item.getProduct().getId())
            .productName(item.getProduct().getName())
            .productSlug(item.getProduct().getSlug())
            .productImageUrl(item.getProduct().getImages().stream()
                .filter(com.lumina.entity.ProductImage::getIsPrimary)
                .findFirst()
                .map(com.lumina.entity.ProductImage::getUrl)
                .orElse(null))
            .variantId(item.getVariant() != null ? item.getVariant().getId() : null)
            .variantName(item.getVariant() != null ? item.getVariant().getVariantName() : null)
            .quantity(item.getQuantity())
            .unitPrice(item.getUnitPrice())
            .discount(item.getDiscount())
            .total(item.getTotal())
            .stockQuantity(item.getVariant() != null ? item.getVariant().getStockQuantity() : 0)
            .inStock(item.getVariant() != null && item.getVariant().getStockQuantity() >= item.getQuantity())
            .build();
    }
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AddToCartRequest {
    @NotNull(message = "Product ID is required")
    private Long productId;

    private Long variantId;

    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Quantity must be at least 1")
    @Max(value = 10, message = "Quantity cannot exceed 10")
    private Integer quantity = 1;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateCartItemRequest {
    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Quantity must be at least 1")
    @Max(value = 10, message = "Quantity cannot exceed 10")
    private Integer quantity;
}
