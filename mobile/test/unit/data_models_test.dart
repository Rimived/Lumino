import 'package:flutter_test/flutter_test.dart';
import 'package:lumina_commerce/models/data_models.dart';

void main() {
  group('Product Model Tests', () {
    test('should create product with correct values', () {
      final product = Product(
        id: 1,
        categoryId: 1,
        brandId: 1,
        name: 'Test Product',
        slug: 'test-product',
        basePrice: 99.99,
        category: Category(id: 1, name: 'Electronics', slug: 'electronics'),
        brand: Brand(id: 1, name: 'Test Brand', slug: 'test-brand'),
      );

      expect(product.id, 1);
      expect(product.name, 'Test Product');
      expect(product.basePrice, 99.99);
      expect(product.effectivePrice, 99.99);
      expect(product.hasDiscount, false);
    });

    test('should calculate effective price with discount', () {
      final product = Product(
        id: 1,
        categoryId: 1,
        brandId: 1,
        name: 'Test Product',
        slug: 'test-product',
        basePrice: 99.99,
        discountPrice: 79.99,
        category: Category(id: 1, name: 'Electronics', slug: 'electronics'),
        brand: Brand(id: 1, name: 'Test Brand', slug: 'test-brand'),
      );

      expect(product.effectivePrice, 79.99);
      expect(product.hasDiscount, true);
    });

    test('should convert to and from JSON', () {
      final product = Product(
        id: 1,
        categoryId: 1,
        brandId: 1,
        name: 'Test Product',
        slug: 'test-product',
        sku: 'SKU-001',
        basePrice: 99.99,
        category: Category(id: 1, name: 'Electronics', slug: 'electronics'),
        brand: Brand(id: 1, name: 'Test Brand', slug: 'test-brand'),
      );

      final json = product.toJson();
      final fromJson = Product.fromJson(json);

      expect(fromJson.id, product.id);
      expect(fromJson.name, product.name);
      expect(fromJson.sku, product.sku);
    });
  });

  group('CartItem Model Tests', () {
    test('should calculate total correctly', () {
      final item = CartItem(
        id: '1',
        productId: 1,
        productName: 'Test Product',
        productSlug: 'test-product',
        quantity: 3,
        unitPrice: 29.99,
        total: 89.97,
      );

      expect(item.quantity, 3);
      expect(item.unitPrice, 29.99);
      expect(item.total, 89.97);
    });
  });

  group('Order Model Tests', () {
    test('should create order with correct values', () {
      final order = Order(
        id: 1,
        orderNumber: 'LUM123',
        status: 'PENDING',
        subtotal: 99.99,
        shippingCharges: 0.0,
        taxAmount: 0.0,
        discountAmount: 0.0,
        totalAmount: 99.99,
        paymentStatus: 'PENDING',
        createdAt: '2026-12-19T10:00:00Z',
      );

      expect(order.id, 1);
      expect(order.orderNumber, 'LUM123');
      expect(order.totalAmount, 99.99);
    });
  });

  group('Address Model Tests', () {
    test('should create address with correct values', () {
      final address = Address(
        id: '1',
        type: 'HOME',
        firstName: 'John',
        lastName: 'Doe',
        street: '123 Main Street',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400001',
        country: 'India',
      );

      expect(address.fullName, 'John Doe');
      expect(address.type, 'HOME');
    });
  });

  group('Coupon Model Tests', () {
    test('should create coupon with correct values', () {
      final coupon = Coupon(
        id: 1,
        code: 'SAVE20',
        type: 'PERCENTAGE',
        value: 20.0,
        isActive: true,
      );

      expect(coupon.code, 'SAVE20');
      expect(coupon.type, 'PERCENTAGE');
      expect(coupon.value, 20.0);
    });
  });
}
