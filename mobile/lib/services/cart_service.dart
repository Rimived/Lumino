import '../core/network/api_client.dart';
import '../models/data_models.dart';

class CartService {
  final ApiClient _apiClient = ApiClient();

  Future<Cart> getCart({String? sessionId}) async {
    final headers = <String, dynamic>{};
    if (sessionId != null && sessionId.isNotEmpty) {
      headers['X-Session-Id'] = sessionId;
    }
    final response = await _apiClient.dio.get(
      '/cart',
      options: Options(headers: headers),
    );
    return Cart.fromJson(response.data['data'] ?? response.data);
  }

  Future<Cart> addToCart({
    required int productId,
    int? variantId,
    required int quantity,
    String? sessionId,
  }) async {
    final headers = <String, dynamic>{};
    if (sessionId != null && sessionId.isNotEmpty) {
      headers['X-Session-Id'] = sessionId;
    }
    final response = await _apiClient.dio.post(
      '/cart/add',
      data: {
        'productId': productId,
        'variantId': variantId,
        'quantity': quantity,
      },
      options: Options(headers: headers),
    );
    return Cart.fromJson(response.data['data'] ?? response.data);
  }

  Future<Cart> updateCartItem({
    required int itemId,
    required int quantity,
    String? sessionId,
  }) async {
    final headers = <String, dynamic>{};
    if (sessionId != null && sessionId.isNotEmpty) {
      headers['X-Session-Id'] = sessionId;
    }
    final response = await _apiClient.dio.put(
      '/cart/items/$itemId',
      data: {'quantity': quantity},
      options: Options(headers: headers),
    );
    return Cart.fromJson(response.data['data'] ?? response.data);
  }

  Future<Cart> removeFromCart({
    required int itemId,
    String? sessionId,
  }) async {
    final headers = <String, dynamic>{};
    if (sessionId != null && sessionId.isNotEmpty) {
      headers['X-Session-Id'] = sessionId;
    }
    final response = await _apiClient.dio.delete(
      '/cart/items/$itemId',
      options: Options(headers: headers),
    );
    return Cart.fromJson(response.data['data'] ?? response.data);
  }

  Future<void> clearCart({String? sessionId}) async {
    final headers = <String, dynamic>{};
    if (sessionId != null && sessionId.isNotEmpty) {
      headers['X-Session-Id'] = sessionId;
    }
    await _apiClient.dio.delete(
      '/cart',
      options: Options(headers: headers),
    );
  }
}

class OrderService {
  final ApiClient _apiClient = ApiClient();

  Future<Map<String, dynamic>> checkout({
    required int shippingAddressId,
    int? billingAddressId,
    String? couponCode,
    required String paymentProvider,
    String? paymentMethod,
    String? sessionId,
  }) async {
    final headers = <String, dynamic>{};
    if (sessionId != null && sessionId.isNotEmpty) {
      headers['X-Session-Id'] = sessionId;
    }
    final response = await _apiClient.dio.post(
      '/orders/checkout',
      data: {
        'shippingAddressId': shippingAddressId,
        'billingAddressId': billingAddressId,
        'couponCode': couponCode,
        'paymentProvider': paymentProvider,
        'paymentMethod': paymentMethod,
      },
      options: Options(headers: headers),
    );
    return response.data['data'] ?? response.data;
  }

  Future<Order> getOrder(int orderId) async {
    final response = await _apiClient.dio.get('/orders/$orderId');
    return Order.fromJson(response.data['data'] ?? response.data);
  }

  Future<List<Order>> getOrders({int page = 0, int size = 20}) async {
    final response = await _apiClient.dio.get(
      '/orders',
      queryParameters: {'page': page, 'size': size},
    );
    final data = response.data['data'] ?? response.data;
    return (data['content'] as List?)
        ?.map((e) => Order.fromJson(e))
        .toList() ?? [];
  }

  Future<Order> cancelOrder(int orderId) async {
    final response = await _apiClient.dio.post('/orders/$orderId/cancel');
    return Order.fromJson(response.data['data'] ?? response.data);
  }

  Future<Map<String, dynamic>> createRazorpayOrder(int orderId) async {
    final response = await _apiClient.dio.post(
      '/payments/razorpay/create/$orderId',
    );
    return response.data['data'] ?? response.data;
  }

  Future<void> verifyRazorpayPayment({
    required String razorpayOrderId,
    required String razorpayPaymentId,
    required String razorpaySignature,
  }) async {
    await _apiClient.dio.post(
      '/payments/razorpay/verify',
      data: {
        'razorpayOrderId': razorpayOrderId,
        'razorpayPaymentId': razorpayPaymentId,
        'razorpaySignature': razorpaySignature,
      },
    );
  }
}

class CouponService {
  final ApiClient _apiClient = ApiClient();

  Future<Map<String, dynamic>> validateCoupon(
    String code,
    double orderAmount,
  ) async {
    final response = await _apiClient.dio.get(
      '/coupons/validate/$code',
      queryParameters: {'orderAmount': orderAmount},
    );
    return response.data['data'] ?? response.data;
  }
}
