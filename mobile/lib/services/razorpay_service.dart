import 'package:flutter/material.dart';
import 'package:razorpay_flutter/razorpay_flutter.dart';
import '../core/network/api_client.dart';
import '../core/storage/secure_storage.dart';
import '../models/data_models.dart';

class RazorpayService {
  static Razorpay? _razorpay;
  static final RazorpayService _instance = RazorpayService._internal();
  factory RazorpayService() => _instance;
  RazorpayService._internal() {
    _razorpay = Razorpay();
    _razorpay!.on(Razorpay.EVENT_PAYMENT_SUCCESS, _handlePaymentSuccess);
    _razorpay!.on(Razorpay.EVENT_PAYMENT_ERROR, _handlePaymentError);
    _razorpay!.on(Razorpay.EVENT_EXTERNAL_WALLET, _handleExternalWallet);
  }

  final ApiClient _apiClient = ApiClient();

  void _handlePaymentSuccess(PaymentSuccessResponse response) {
    debugPrint('Payment Success: ${response.paymentId}');
  }

  void _handlePaymentError(PaymentFailureResponse response) {
    debugPrint('Payment Error: ${response.message}');
  }

  void _handleExternalWallet(ExternalWalletResponse response) {
    debugPrint('External Wallet: ${response.walletName}');
  }

  /// Create a Razorpay order on the backend and open the payment modal
  Future<Map<String, dynamic>?> createOrderAndOpenCheckout({
    required int orderId,
    required double amount,
    required String name,
    required String email,
    required String contact,
  }) async {
    try {
      // Step 1: Create Razorpay order on backend
      final response = await _apiClient.dio.post(
        '/payments/razorpay/create/$orderId',
      );
      final data = response.data['data'] ?? response.data;
      final razorpayOrderId = data['razorpayOrderId'];

      // Step 2: Configure Razorpay options
      var options = {
        'key': 'your_razorpay_key_id', // Should come from env/config
        'amount': (amount * 100).toInt(), // Razorpay expects amount in smallest currency unit
        'currency': 'INR',
        'name': 'Lumina Commerce',
        'description': 'Order #$orderId',
        'order_id': razorpayOrderId,
        'prefill': {
          'name': name,
          'email': email,
          'contact': contact,
        },
        'theme': {
          'color': '#1C1917',
        },
      };

      // Step 3: Open Razorpay checkout
      _razorpay!.open(options);

      return data;
    } catch (e) {
      debugPrint('Razorpay order creation error: $e');
      return null;
    }
  }

  /// Verify payment with the backend
  Future<bool> verifyPayment({
    required String razorpayOrderId,
    required String razorpayPaymentId,
    required String razorpaySignature,
  }) async {
    try {
      final response = await _apiClient.dio.post(
        '/payments/razorpay/verify',
        data: {
          'razorpayOrderId': razorpayOrderId,
          'razorpayPaymentId': razorpayPaymentId,
          'razorpaySignature': razorpaySignature,
        },
      );
      return response.data['success'] == true;
    } catch (e) {
      debugPrint('Payment verification error: $e');
      return false;
    }
  }

  void clear() {
    _razorpay?.clear();
  }
}
