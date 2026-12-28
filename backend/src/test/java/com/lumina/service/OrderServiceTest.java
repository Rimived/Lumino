package com.lumina.service;

import com.lumina.entity.Order;
import com.lumina.entity.OrderItem;
import com.lumina.entity.Product;
import com.lumina.entity.ProductVariant;
import com.lumina.entity.Cart;
import com.lumina.entity.CartItem;
import com.lumina.entity.User;
import com.lumina.repository.OrderRepository;
import com.lumina.repository.OrderItemRepository;
import com.lumina.repository.CartRepository;
import com.lumina.repository.CartItemRepository;
import com.lumina.repository.ProductRepository;
import com.lumina.repository.ProductVariantRepository;
import com.lumina.repository.UserRepository;
import com.lumina.repository.CouponRepository;
import com.lumina.repository.InventoryRepository;
import com.lumina.exception.ApiException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.BeforeEach;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.junit.jupiter.api.extension.ExtendWith;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.HashSet;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private OrderItemRepository orderItemRepository;

    @Mock
    private CartRepository cartRepository;

    @Mock
    private CartItemRepository cartItemRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private ProductVariantRepository variantRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private CouponRepository couponRepository;

    @Mock
    private InventoryRepository inventoryRepository;

    @InjectMocks
    private OrderService orderService;

    private User testUser;
    private Order testOrder;
    private Cart testCart;
    private CartItem testCartItem;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setEmail("john@example.com");

        testOrder = new Order();
        testOrder.setId(1L);
        testOrder.setOrderNumber("LUM123");
        testOrder.setUser(testUser);
        testOrder.setStatus(Order.OrderStatus.PENDING);
        testOrder.setSubtotal(new BigDecimal("100.00"));
        testOrder.setShippingCharges(new BigDecimal("0.00"));
        testOrder.setTaxAmount(new BigDecimal("0.00"));
        testOrder.setDiscountAmount(new BigDecimal("0.00"));
        testOrder.setTotalAmount(new BigDecimal("100.00"));
        testOrder.setPaymentStatus(Order.PaymentStatus.PENDING);

        testCart = new Cart();
        testCart.setId(1L);
        testCart.setUser(testUser);

        Product testProduct = new Product();
        testProduct.setId(1L);
        testProduct.setName("Test Product");

        testCartItem = new CartItem();
        testCartItem.setId(1L);
        testCartItem.setProduct(testProduct);
        testCartItem.setQuantity(1);
        testCartItem.setUnitPrice(new BigDecimal("100.00"));
        testCartItem.setTotal(new BigDecimal("100.00"));
    }

    @Test
    @DisplayName("Should get order by ID for owner")
    void getOrderById_Owner_ReturnsOrder() {
        // Given
        when(orderRepository.findById(1L)).thenReturn(Optional.of(testOrder));

        // When
        com.lumina.dto.order.OrderResponse response = orderService.getOrderById(1L, 1L);

        // Then
        assertNotNull(response);
        assertEquals("LUM123", response.getOrderNumber());
    }

    @Test
    @DisplayName("Should throw exception when order not found")
    void getOrderById_NonExisting_ThrowsException() {
        // Given
        when(orderRepository.findById(999L)).thenReturn(Optional.empty());

        // When & Then
        assertThrows(ApiException.class, () -> orderService.getOrderById(999L, 1L));
    }

    @Test
    @DisplayName("Should throw exception when order does not belong to user")
    void getOrderById_NotOwner_ThrowsException() {
        // Given
        when(orderRepository.findById(1L)).thenReturn(Optional.of(testOrder));

        // When & Then
        assertThrows(ApiException.class, () -> orderService.getOrderById(1L, 999L));
    }

    @Test
    @DisplayName("Should cancel order successfully")
    void cancelOrder_ValidOrder_ReturnsCancelledOrder() {
        // Given
        when(orderRepository.findById(1L)).thenReturn(Optional.of(testOrder));
        when(orderItemRepository.findByOrder(testOrder)).thenReturn(List.of());
        when(orderRepository.save(any(Order.class))).thenReturn(testOrder);

        // When
        com.lumina.dto.order.OrderResponse response = orderService.cancelOrder(1L, 1L);

        // Then
        assertNotNull(response);
        assertEquals(Order.OrderStatus.CANCELLED, response.getStatus());
    }

    @Test
    @DisplayName("Should throw exception when cancelling delivered order")
    void cancelOrder_DeliveredOrder_ThrowsException() {
        // Given
        testOrder.setStatus(Order.OrderStatus.DELIVERED);
        when(orderRepository.findById(1L)).thenReturn(Optional.of(testOrder));

        // When & Then
        assertThrows(ApiException.class, () -> orderService.cancelOrder(1L, 1L));
    }
}
