import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../navigation/app_router.dart';
import '../models/data_models.dart';
import '../services/auth_service.dart';
import '../services/product_service.dart';
import '../services/cart_service.dart';
import '../services/order_service.dart';
import '../core/storage/secure_storage.dart';

// Service providers
final authServiceProvider = Provider<AuthService>((ref) => AuthService());
final productServiceProvider = Provider<ProductService>((ref) => ProductService());
final cartServiceProvider = Provider<CartService>((ref) => CartService());
final orderServiceProvider = Provider<OrderService>((ref) => OrderService());
final couponServiceProvider = Provider<CouponService>((ref) => CouponService());
final appRouterProvider = Provider<GoRouter>((ref) => throw UnimplementedError('Set in main.dart'));

// Auth state
final authProvider = StateNotifierProvider<AuthNotifier, AsyncValue<User?>>((ref) {
  return AuthNotifier(ref.read(authServiceProvider));
});

class AuthNotifier extends StateNotifier<AsyncValue<User?>> {
  final AuthService _authService;

  AuthNotifier(this._authService) : super(const AsyncValue.loading()) {
    _init();
  }

  Future<void> _init() async {
    try {
      final isLoggedIn = await SecureStorage.isLoggedIn();
      if (isLoggedIn) {
        final user = await _authService.getProfile();
        state = AsyncValue.data(user);
      } else {
        state = const AsyncValue.data(null);
      }
    } catch (e, stack) {
      state = AsyncValue.error(e, stack);
    }
  }

  Future<bool> login(String email, String password) async {
    state = const AsyncValue.loading();
    try {
      final authResponse = await _authService.login(email, password);
      await SecureStorage.saveAuthTokens(
        accessToken: authResponse.accessToken,
        refreshToken: authResponse.refreshToken,
      );
      await SecureStorage.saveUserInfo(
        userId: authResponse.userId,
        email: authResponse.email,
        fullName: authResponse.fullName,
        roles: authResponse.roles,
      );
      final user = await _authService.getProfile();
      state = AsyncValue.data(user);
      return true;
    } catch (e, stack) {
      state = AsyncValue.error(e, stack);
      return false;
    }
  }

  Future<bool> register({
    required String firstName,
    required String lastName,
    required String email,
    required String password,
    String? phone,
  }) async {
    state = const AsyncValue.loading();
    try {
      final authResponse = await _authService.register(
        firstName: firstName,
        lastName: lastName,
        email: email,
        password: password,
        phone: phone,
      );
      await SecureStorage.saveAuthTokens(
        accessToken: authResponse.accessToken,
        refreshToken: authResponse.refreshToken,
      );
      await SecureStorage.saveUserInfo(
        userId: authResponse.userId,
        email: authResponse.email,
        fullName: authResponse.fullName,
        roles: authResponse.roles,
      );
      final user = await _authService.getProfile();
      state = AsyncValue.data(user);
      return true;
    } catch (e, stack) {
      state = AsyncValue.error(e, stack);
      return false;
    }
  }

  Future<void> logout() async {
    await _authService.logout();
    await SecureStorage.clearAuth();
    state = const AsyncValue.data(null);
  }

  Future<void> refreshProfile() async {
    try {
      final user = await _authService.getProfile();
      state = AsyncValue.data(user);
    } catch (e, stack) {
      state = AsyncValue.error(e, stack);
    }
  }
}

// Cart state
final cartProvider = StateNotifierProvider<CartNotifier, AsyncValue<Cart?>>((ref) {
  return CartNotifier(ref.read(cartServiceProvider));
});

class CartNotifier extends StateNotifier<AsyncValue<Cart?>> {
  final CartService _cartService;

  CartNotifier(this._cartService) : super(const AsyncValue.loading()) {
    _init();
  }

  Future<void> _init() async {
    try {
      final sessionId = await SecureStorage.getCartSessionId();
      final cart = await _cartService.getCart(sessionId: sessionId);
      state = AsyncValue.data(cart);
    } catch (e, stack) {
      state = AsyncValue.error(e, stack);
    }
  }

  Future<bool> addToCart({
    required int productId,
    int? variantId,
    required int quantity,
  }) async {
    try {
      final sessionId = await SecureStorage.getCartSessionId();
      final cart = await _cartService.addToCart(
        productId: productId,
        variantId: variantId,
        quantity: quantity,
        sessionId: sessionId,
      );
      await SecureStorage.saveCartSessionId(cart.id.toString());
      state = AsyncValue.data(cart);
      return true;
    } catch (e, stack) {
      state = AsyncValue.error(e, stack);
      return false;
    }
  }

  Future<bool> updateQuantity(int itemId, int quantity) async {
    try {
      final sessionId = await SecureStorage.getCartSessionId();
      final cart = await _cartService.updateCartItem(
        itemId: itemId,
        quantity: quantity,
        sessionId: sessionId,
      );
      state = AsyncValue.data(cart);
      return true;
    } catch (e, stack) {
      state = AsyncValue.error(e, stack);
      return false;
    }
  }

  Future<bool> removeItem(int itemId) async {
    try {
      final sessionId = await SecureStorage.getCartSessionId();
      final cart = await _cartService.removeFromCart(
        itemId: itemId,
        sessionId: sessionId,
      );
      state = AsyncValue.data(cart);
      return true;
    } catch (e, stack) {
      state = AsyncValue.error(e, stack);
      return false;
    }
  }

  Future<void> refresh() async {
    try {
      final sessionId = await SecureStorage.getCartSessionId();
      final cart = await _cartService.getCart(sessionId: sessionId);
      state = AsyncValue.data(cart);
    } catch (e, stack) {
      state = AsyncValue.error(e, stack);
    }
  }
}

// Product state
final productProvider = StateNotifierProvider<ProductNotifier, AsyncValue<Product?>>((ref) {
  return ProductNotifier(ref.read(productServiceProvider));
});

class ProductNotifier extends StateNotifier<AsyncValue<Product?>> {
  final ProductService _productService;

  ProductNotifier(this._productService) : super(const AsyncValue.loading());

  Future<void> loadProduct(String slug) async {
    state = const AsyncValue.loading();
    try {
      final product = await _productService.getProduct(slug);
      state = AsyncValue.data(product);
    } catch (e, stack) {
      state = AsyncValue.error(e, stack);
    }
  }
}

// Products list state
final productsProvider = StateNotifierProvider<ProductsNotifier, AsyncValue<List<Product>>>((ref) {
  return ProductsNotifier(ref.read(productServiceProvider));
});

class ProductsNotifier extends StateNotifier<AsyncValue<List<Product>>> {
  final ProductService _productService;

  ProductsNotifier(this._productService) : super(const AsyncValue.loading()) {
    loadProducts();
  }

  Future<void> loadProducts({
    String? keyword,
    int? categoryId,
    int? brandId,
  }) async {
    state = const AsyncValue.loading();
    try {
      final products = await _productService.getProducts(
        keyword: keyword,
        categoryId: categoryId,
        brandId: brandId,
      );
      state = AsyncValue.data(products);
    } catch (e, stack) {
      state = AsyncValue.error(e, stack);
    }
  }

  Future<void> loadFeatured() async {
    state = const AsyncValue.loading();
    try {
      final products = await _productService.getFeaturedProducts();
      state = AsyncValue.data(products);
    } catch (e, stack) {
      state = AsyncValue.error(e, stack);
    }
  }

  Future<void> loadBestsellers() async {
    state = const AsyncValue.loading();
    try {
      final products = await _productService.getBestsellerProducts();
      state = AsyncValue.data(products);
    } catch (e, stack) {
      state = AsyncValue.error(e, stack);
    }
  }

  Future<void> loadNewArrivals() async {
    state = const AsyncValue.loading();
    try {
      final products = await _productService.getNewArrivals();
      state = AsyncValue.data(products);
    } catch (e, stack) {
      state = AsyncValue.error(e, stack);
    }
  }
}

// Categories state
final categoriesProvider = StateNotifierProvider<CategoriesNotifier, AsyncValue<List<Category>>>((ref) {
  return CategoriesNotifier(ref.read(productServiceProvider));
});

class CategoriesNotifier extends StateNotifier<AsyncValue<List<Category>>> {
  final ProductService _productService;

  CategoriesNotifier(this._productService) : super(const AsyncValue.loading()) {
    loadCategories();
  }

  Future<void> loadCategories() async {
    state = const AsyncValue.loading();
    try {
      final categories = await _productService.getCategories();
      state = AsyncValue.data(categories);
    } catch (e, stack) {
      state = AsyncValue.error(e, stack);
    }
  }
}

// Brands state
final brandsProvider = StateNotifierProvider<BrandsNotifier, AsyncValue<List<Brand>>>((ref) {
  return BrandsNotifier(ref.read(productServiceProvider));
});

class BrandsNotifier extends StateNotifier<AsyncValue<List<Brand>>> {
  final ProductService _productService;

  BrandsNotifier(this._productService) : super(const AsyncValue.loading()) {
    loadBrands();
  }

  Future<void> loadBrands() async {
    state = const AsyncValue.loading();
    try {
      final brands = await _productService.getBrands();
      state = AsyncValue.data(brands);
    } catch (e, stack) {
      state = AsyncValue.error(e, stack);
    }
  }
}

// Orders state
final ordersProvider = StateNotifierProvider<OrdersNotifier, AsyncValue<List<Order>>>((ref) {
  return OrdersNotifier(ref.read(orderServiceProvider));
});

class OrdersNotifier extends StateNotifier<AsyncValue<List<Order>>> {
  final OrderService _orderService;

  OrdersNotifier(this._orderService) : super(const AsyncValue.loading()) {
    loadOrders();
  }

  Future<void> loadOrders() async {
    state = const AsyncValue.loading();
    try {
      final orders = await _orderService.getOrders();
      state = AsyncValue.data(orders);
    } catch (e, stack) {
      state = AsyncValue.error(e, stack);
    }
  }
}
