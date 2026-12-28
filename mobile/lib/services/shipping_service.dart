import '../core/network/api_client.dart';
import '../models/data_models.dart';

class ShippingService {
  final ApiClient _apiClient = ApiClient();

  /// Get shipping methods available for an order
  Future<List<Map<String, dynamic>>> getShippingMethods({
    required double orderAmount,
    required String pincode,
  }) async {
    final response = await _apiClient.dio.get(
      '/shipping/methods',
      queryParameters: {
        'orderAmount': orderAmount,
        'pincode': pincode,
      },
    );
    final data = response.data['data'] ?? response.data;
    return (data as List).map((e) => Map<String, dynamic>.from(e)).toList();
  }

  /// Check delivery availability by PIN code
  Future<Map<String, dynamic>> checkDeliveryAvailability({
    required String pincode,
    required int productId,
  }) async {
    final response = await _apiClient.dio.get(
      '/shipping/check-pincode',
      queryParameters: {
        'pincode': pincode,
        'productId': productId,
      },
    );
    return response.data['data'] ?? response.data;
  }

  /// Get shipping/tracking info for an order
  Future<Map<String, dynamic>> getTrackingInfo(int orderId) async {
    final response = await _apiClient.dio.get('/shipping/track/$orderId');
    return response.data['data'] ?? response.data;
  }

  /// Generate shipping label
  Future<Map<String, dynamic>> generateShippingLabel(int orderId) async {
    final response = await _apiClient.dio.post(
      '/shipping/label/$orderId',
    );
    return response.data['data'] ?? response.data;
  }

  /// Schedule pickup
  Future<Map<String, dynamic>> schedulePickup({
    required int orderId,
    required String date,
    required String timeSlot,
  }) async {
    final response = await _apiClient.dio.post(
      '/shipping/pickup',
      data: {
        'orderId': orderId,
        'date': date,
        'timeSlot': timeSlot,
      },
    );
    return response.data['data'] ?? response.data;
  }
}

class ReturnService {
  final ApiClient _apiClient = ApiClient();

  /// Create a return request
  Future<Map<String, dynamic>> createReturnRequest({
    required int orderId,
    required int orderItemId,
    required String reason,
    required String description,
  }) async {
    final response = await _apiClient.dio.post(
      '/returns',
      data: {
        'orderId': orderId,
        'orderItemId': orderItemId,
        'reason': reason,
        'description': description,
      },
    );
    return response.data['data'] ?? response.data;
  }

  /// Get return requests for user
  Future<List<Map<String, dynamic>>> getReturnRequests() async {
    final response = await _apiClient.dio.get('/returns');
    final data = response.data['data'] ?? response.data;
    return (data as List).map((e) => Map<String, dynamic>.from(e)).toList();
  }

  /// Cancel a return request
  Future<void> cancelReturnRequest(int returnId) async {
    await _apiClient.dio.delete('/returns/$returnId');
  }
}

class RefundService {
  final ApiClient _apiClient = ApiClient();

  /// Get refund status for an order
  Future<Map<String, dynamic>> getRefundStatus(int orderId) async {
    final response = await _apiClient.dio.get('/refunds/$orderId');
    return response.data['data'] ?? response.data;
  }

  /// Initiate a refund
  Future<Map<String, dynamic>> initiateRefund({
    required int orderId,
    required double amount,
    required String reason,
  }) async {
    final response = await _apiClient.dio.post(
      '/refunds',
      data: {
        'orderId': orderId,
        'amount': amount,
        'reason': reason,
      },
    );
    return response.data['data'] ?? response.data;
  }
}
