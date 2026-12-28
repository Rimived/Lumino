package com.lumina.service;

import com.lumina.entity.Product;
import com.lumina.entity.Category;
import com.lumina.entity.Brand;
import com.lumina.repository.ProductRepository;
import com.lumina.repository.CategoryRepository;
import com.lumina.repository.BrandRepository;
import com.lumina.exception.ApiException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.BeforeEach;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private BrandRepository brandRepository;

    @InjectMocks
    private ProductService productService;

    private Product testProduct;
    private Category testCategory;
    private Brand testBrand;

    @BeforeEach
    void setUp() {
        testCategory = new Category();
        testCategory.setId(1L);
        testCategory.setName("Electronics");
        testCategory.setSlug("electronics");

        testBrand = new Brand();
        testBrand.setId(1L);
        testBrand.setName("Lumina Basics");
        testBrand.setSlug("lumina-basics");

        testProduct = new Product();
        testProduct.setId(1L);
        testProduct.setName("Test Product");
        testProduct.setSlug("test-product");
        testProduct.setSku("SKU-001");
        testProduct.setBasePrice(new BigDecimal("99.99"));
        testProduct.setCategory(testCategory);
        testProduct.setBrand(testBrand);
        testProduct.setIsActive(true);
    }

    @Test
    @DisplayName("Should get product by slug successfully")
    void getProductBySlug_ExistingSlug_ReturnsProduct() {
        // Given
        when(productRepository.findBySlug("test-product")).thenReturn(Optional.of(testProduct));

        // When
        com.lumina.dto.product.ProductResponse response = productService.getProductBySlug("test-product");

        // Then
        assertNotNull(response);
        assertEquals("Test Product", response.getName());
        assertEquals("SKU-001", response.getSku());
    }

    @Test
    @DisplayName("Should throw exception when product not found")
    void getProductBySlug_NonExistingSlug_ThrowsException() {
        // Given
        when(productRepository.findBySlug("non-existent")).thenReturn(Optional.empty());

        // When & Then
        assertThrows(ApiException.class, () -> productService.getProductBySlug("non-existent"));
    }

    @Test
    @DisplayName("Should create product successfully")
    void createProduct_ValidRequest_ReturnsProduct() {
        // Given
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(testCategory));
        when(brandRepository.findById(1L)).thenReturn(Optional.of(testBrand));
        when(productRepository.existsBySku("SKU-001")).thenReturn(false);
        when(productRepository.existsBySlug(anyString())).thenReturn(false);
        when(productRepository.save(any(Product.class))).thenReturn(testProduct);

        com.lumina.dto.product.ProductCreateRequest request = new com.lumina.dto.product.ProductCreateRequest();
        request.setCategoryId(1L);
        request.setBrandId(1L);
        request.setName("Test Product");
        request.setSku("SKU-001");
        request.setBasePrice(new BigDecimal("99.99"));

        // When
        com.lumina.dto.product.ProductResponse response = productService.createProduct(request);

        // Then
        assertNotNull(response);
        assertEquals("Test Product", response.getName());
        verify(productRepository).save(any(Product.class));
    }

    @Test
    @DisplayName("Should throw exception when SKU already exists")
    void createProduct_DuplicateSku_ThrowsException() {
        // Given
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(testCategory));
        when(brandRepository.findById(1L)).thenReturn(Optional.of(testBrand));
        when(productRepository.existsBySku("SKU-001")).thenReturn(true);

        com.lumina.dto.product.ProductCreateRequest request = new com.lumina.dto.product.ProductCreateRequest();
        request.setCategoryId(1L);
        request.setBrandId(1L);
        request.setName("Test Product");
        request.setSku("SKU-001");
        request.setBasePrice(new BigDecimal("99.99"));

        // When & Then
        assertThrows(ApiException.class, () -> productService.createProduct(request));
    }

    @Test
    @DisplayName("Should get featured products")
    void getFeaturedProducts_ReturnsList() {
        // Given
        when(productRepository.findByIsActiveTrueAndIsFeaturedTrueOrderByCreatedAtDesc())
            .thenReturn(List.of(testProduct));

        // When
        List<com.lumina.dto.product.ProductResponse> products = productService.getFeaturedProducts();

        // Then
        assertNotNull(products);
        assertEquals(1, products.size());
        assertEquals("Test Product", products.get(0).getName());
    }
}
