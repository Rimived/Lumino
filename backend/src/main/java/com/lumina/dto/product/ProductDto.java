package com.lumina.dto.product;

import com.lumina.entity.Product;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductResponse {
    private Long id;
    private String name;
    private String slug;
    private String sku;
    private String description;
    private String shortDescription;
    private BigDecimal basePrice;
    private BigDecimal discountPrice;
    private Integer weightGrams;
    private Integer lengthCm;
    private Integer widthCm;
    private Integer heightCm;
    private boolean isActive;
    private boolean isFeatured;
    private boolean isBestseller;
    private boolean isNewArrival;
    private Instant createdAt;
    private Instant updatedAt;
    private CategoryResponse category;
    private BrandResponse brand;
    private List<ProductImageResponse> images;
    private List<ProductVariantResponse> variants;
    private Double averageRating;
    private Long reviewCount;

    public static ProductResponse fromEntity(Product product) {
        return ProductResponse.builder()
            .id(product.getId())
            .name(product.getName())
            .slug(product.getSlug())
            .sku(product.getSku())
            .description(product.getDescription())
            .shortDescription(product.getShortDescription())
            .basePrice(product.getBasePrice())
            .discountPrice(product.getDiscountPrice())
            .weightGrams(product.getWeightGrams())
            .lengthCm(product.getLengthCm())
            .widthCm(product.getWidthCm())
            .heightCm(product.getHeightCm())
            .isActive(product.getIsActive())
            .isFeatured(product.getIsFeatured())
            .isBestseller(product.getIsBestseller())
            .isNewArrival(product.getIsNewArrival())
            .createdAt(product.getCreatedAt())
            .updatedAt(product.getUpdatedAt())
            .category(product.getCategory() != null ? CategoryResponse.fromEntity(product.getCategory()) : null)
            .brand(product.getBrand() != null ? BrandResponse.fromEntity(product.getBrand()) : null)
            .build();
    }
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductCreateRequest {
    @NotNull(message = "Category ID is required")
    private Long categoryId;

    @NotNull(message = "Brand ID is required")
    private Long brandId;

    @NotBlank(message = "Product name is required")
    @Size(max = 200, message = "Product name must not exceed 200 characters")
    private String name;

    @NotBlank(message = "SKU is required")
    @Size(max = 100, message = "SKU must not exceed 100 characters")
    private String sku;

    @Size(max = 1000, message = "Description must not exceed 1000 characters")
    private String description;

    @Size(max = 500, message = "Short description must not exceed 500 characters")
    private String shortDescription;

    @NotNull(message = "Base price is required")
    @DecimalMin(value = "0.0", inclusive = false, message = "Base price must be greater than 0")
    private BigDecimal basePrice;

    @DecimalMin(value = "0.0", message = "Discount price must be >= 0")
    private BigDecimal discountPrice;

    private Integer weightGrams;
    private Integer lengthCm;
    private Integer widthCm;
    private Integer heightCm;

    private boolean featured;
    private boolean bestseller;
    private boolean newArrival;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductUpdateRequest {
    @NotNull(message = "Category ID is required")
    private Long categoryId;

    @NotNull(message = "Brand ID is required")
    private Long brandId;

    @NotBlank(message = "Product name is required")
    private String name;

    @NotBlank(message = "SKU is required")
    private String sku;

    @Size(max = 1000)
    private String description;

    @Size(max = 500)
    private String shortDescription;

    @NotNull(message = "Base price is required")
    @DecimalMin(value = "0.0", inclusive = false)
    private BigDecimal basePrice;

    @DecimalMin(value = "0.0")
    private BigDecimal discountPrice;

    private Integer weightGrams;
    private Integer lengthCm;
    private Integer widthCm;
    private Integer heightCm;

    private boolean isActive;
    private boolean isFeatured;
    private boolean isBestseller;
    private boolean isNewArrival;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductListResponse {
    private List<ProductResponse> products;
    private Integer page;
    private Integer size;
    private Long totalElements;
    private Integer totalPages;
    private boolean hasNext;
    private boolean hasPrevious;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CategoryResponse {
    private Long id;
    private String name;
    private String slug;
    private String description;
    private String imageUrl;
    private Long parentId;
    private boolean isActive;
    private Integer sortOrder;
    private Instant createdAt;

    public static CategoryResponse fromEntity(com.lumina.entity.Category category) {
        return CategoryResponse.builder()
            .id(category.getId())
            .name(category.getName())
            .slug(category.getSlug())
            .description(category.getDescription())
            .imageUrl(category.getImageUrl())
            .parentId(category.getParent() != null ? category.getParent().getId() : null)
            .isActive(category.getIsActive())
            .sortOrder(category.getSortOrder())
            .createdAt(category.getCreatedAt())
            .build();
    }
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BrandResponse {
    private Long id;
    private String name;
    private String slug;
    private String description;
    private String logoUrl;
    private String website;
    private boolean isActive;
    private Instant createdAt;

    public static BrandResponse fromEntity(com.lumina.entity.Brand brand) {
        return BrandResponse.builder()
            .id(brand.getId())
            .name(brand.getName())
            .slug(brand.getSlug())
            .description(brand.getDescription())
            .logoUrl(brand.getLogoUrl())
            .website(brand.getWebsite())
            .isActive(brand.getIsActive())
            .createdAt(brand.getCreatedAt())
            .build();
    }
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductImageResponse {
    private Long id;
    private String url;
    private String altText;
    private Integer sortOrder;
    private boolean isPrimary;
    private Instant createdAt;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductVariantResponse {
    private Long id;
    private String variantName;
    private String skuSuffix;
    private BigDecimal priceAdjustment;
    private Integer stockQuantity;
    private boolean isActive;
    private Instant createdAt;
}

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductSearchRequest {
    private String keyword;
    private Long categoryId;
    private Long brandId;
    private BigDecimal minPrice;
    private BigDecimal maxPrice;
    private Integer minRating;
    private String sortBy;
    private String sortDir;
    private Integer page;
    private Integer size;
}
