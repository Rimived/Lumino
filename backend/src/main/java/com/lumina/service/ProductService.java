package com.lumina.service;

import com.lumina.dto.product.*;
import com.lumina.entity.Brand;
import com.lumina.entity.Category;
import com.lumina.entity.Product;
import com.lumina.entity.ProductVariant;
import com.lumina.exception.ApiException;
import com.lumina.repository.BrandRepository;
import com.lumina.repository.CategoryRepository;
import com.lumina.repository.ProductRepository;
import com.lumina.repository.ProductVariantRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final ProductVariantRepository variantRepository;

    @Transactional(readOnly = true)
    public ProductResponse getProductBySlug(String slug) {
        Product product = productRepository.findBySlug(slug)
            .orElseThrow(() -> new ApiException("Product not found", 404));

        if (!product.getIsActive()) {
            throw new ApiException("Product is not available", 404);
        }

        return buildProductResponse(product);
    }

    @Transactional(readOnly = true)
    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ApiException("Product not found", 404));
        return buildProductResponse(product);
    }

    @Transactional(readOnly = true)
    public ProductListResponse getProducts(ProductSearchRequest request) {
        int page = request.getPage() != null ? request.getPage() : 0;
        int size = request.getSize() != null ? request.getSize() : 20;

        Sort sort = Sort.by(Sort.Direction.fromString(request.getSortDir() != null ? request.getSortDir() : "desc"),
            request.getSortBy() != null ? request.getSortBy() : "createdAt");

        PageRequest pageable = PageRequest.of(page, size, sort);

        Page<Product> productPage;
        if (request.getKeyword() != null && !request.getKeyword().isEmpty()) {
            productPage = productRepository.searchByKeyword(request.getKeyword(), pageable);
        } else if (request.getCategoryId() != null) {
            productPage = productRepository.findByIsActiveTrueAndCategoryId(request.getCategoryId(), pageable);
        } else if (request.getBrandId() != null) {
            productPage = productRepository.findByIsActiveTrueAndBrandId(request.getBrandId(), pageable);
        } else {
            productPage = productRepository.findByIsActiveTrueOrderByCreatedAtDesc(pageable);
        }

        List<ProductResponse> responses = productPage.getContent().stream()
            .map(this::buildProductResponse)
            .collect(Collectors.toList());

        return ProductListResponse.builder()
            .products(responses)
            .page(productPage.getNumber())
            .size(productPage.getSize())
            .totalElements(productPage.getTotalElements())
            .totalPages(productPage.getTotalPages())
            .hasNext(productPage.hasNext())
            .hasPrevious(productPage.hasPrevious())
            .build();
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getFeaturedProducts() {
        return productRepository.findByIsActiveTrueAndIsFeaturedTrueOrderByCreatedAtDesc().stream()
            .limit(10)
            .map(this::buildProductResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getBestsellerProducts() {
        return productRepository.findByIsActiveTrueAndIsBestsellerTrueOrderByCreatedAtDesc().stream()
            .limit(10)
            .map(this::buildProductResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getNewArrivalProducts() {
        return productRepository.findByIsActiveTrueAndIsNewArrivalTrueOrderByCreatedAtDesc().stream()
            .limit(10)
            .map(this::buildProductResponse)
            .collect(Collectors.toList());
    }

    @Transactional
    public ProductResponse createProduct(ProductCreateRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
            .orElseThrow(() -> new ApiException("Category not found", 404));

        Brand brand = brandRepository.findById(request.getBrandId())
            .orElseThrow(() -> new ApiException("Brand not found", 404));

        if (productRepository.existsBySku(request.getSku())) {
            throw new ApiException("SKU already exists", 400);
        }

        String slug = generateSlug(request.getName());
        if (productRepository.existsBySlug(slug)) {
            slug = slug + "-" + UUID.randomUUID().toString().substring(0, 8);
        }

        Product product = Product.builder()
            .category(category)
            .brand(brand)
            .name(request.getName())
            .slug(slug)
            .sku(request.getSku())
            .description(request.getDescription())
            .shortDescription(request.getShortDescription())
            .basePrice(request.getBasePrice())
            .discountPrice(request.getDiscountPrice())
            .weightGrams(request.getWeightGrams())
            .lengthCm(request.getLengthCm())
            .widthCm(request.getWidthCm())
            .heightCm(request.getHeightCm())
            .isFeatured(request.isFeatured())
            .isBestseller(request.isBestseller())
            .isNewArrival(request.isNewArrival())
            .isActive(true)
            .build();

        product = productRepository.save(product);
        log.info("Product created: {} (SKU: {})", product.getName(), product.getSku());
        return buildProductResponse(product);
    }

    @Transactional
    public ProductResponse updateProduct(Long id, ProductUpdateRequest request) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ApiException("Product not found", 404));

        Category category = categoryRepository.findById(request.getCategoryId())
            .orElseThrow(() -> new ApiException("Category not found", 404));

        Brand brand = brandRepository.findById(request.getBrandId())
            .orElseThrow(() -> new ApiException("Brand not found", 404));

        if (!product.getSku().equals(request.getSku()) && productRepository.existsBySku(request.getSku())) {
            throw new ApiException("SKU already exists", 400);
        }

        String newSlug = generateSlug(request.getName());
        if (!product.getSlug().equals(newSlug) && productRepository.existsBySlug(newSlug)) {
            throw new ApiException("Product slug already exists", 400);
        }

        product.setCategory(category);
        product.setBrand(brand);
        product.setName(request.getName());
        product.setSlug(newSlug);
        product.setSku(request.getSku());
        product.setDescription(request.getDescription());
        product.setShortDescription(request.getShortDescription());
        product.setBasePrice(request.getBasePrice());
        product.setDiscountPrice(request.getDiscountPrice());
        product.setWeightGrams(request.getWeightGrams());
        product.setLengthCm(request.getLengthCm());
        product.setWidthCm(request.getWidthCm());
        product.setHeightCm(request.getHeightCm());
        product.setIsActive(request.getIsActive());
        product.setIsFeatured(request.getIsFeatured());
        product.setIsBestseller(request.getIsBestseller());
        product.setIsNewArrival(request.getIsNewArrival());

        product = productRepository.save(product);
        log.info("Product updated: {} (ID: {})", product.getName(), product.getId());
        return buildProductResponse(product);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ApiException("Product not found", 404));
        productRepository.delete(product);
        log.info("Product deleted: ID {}", id);
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> getCategories() {
        return categoryRepository.findByIsActiveTrueOrderBySortOrderAsc().stream()
            .map(CategoryResponse::fromEntity)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<BrandResponse> getBrands() {
        return brandRepository.findByIsActiveTrueOrderByCreatedAtDesc().stream()
            .map(BrandResponse::fromEntity)
            .collect(Collectors.toList());
    }

    private ProductResponse buildProductResponse(Product product) {
        ProductResponse response = ProductResponse.fromEntity(product);

        if (product.getImages() != null) {
            response.setImages(product.getImages().stream()
                .sorted((a, b) -> Integer.compare(a.getSortOrder(), b.getSortOrder()))
                .map(img -> ProductImageResponse.builder()
                    .id(img.getId())
                    .url(img.getUrl())
                    .altText(img.getAltText())
                    .sortOrder(img.getSortOrder())
                    .isPrimary(img.getIsPrimary())
                    .createdAt(img.getCreatedAt())
                    .build())
                .collect(Collectors.toList()));
        }

        if (product.getVariants() != null) {
            response.setVariants(product.getVariants().stream()
                .map(v -> ProductVariantResponse.builder()
                    .id(v.getId())
                    .variantName(v.getVariantName())
                    .skuSuffix(v.getSkuSuffix())
                    .priceAdjustment(v.getPriceAdjustment())
                    .stockQuantity(v.getStockQuantity())
                    .isActive(v.getIsActive())
                    .createdAt(v.getCreatedAt())
                    .build())
                .collect(Collectors.toList()));
        }

        return response;
    }

    private String generateSlug(String name) {
        return name.toLowerCase()
            .replaceAll("[^a-z0-9]+", "-")
            .replaceAll("^-|-$", "")
            .substring(0, Math.min(name.length(), 100));
    }
}
