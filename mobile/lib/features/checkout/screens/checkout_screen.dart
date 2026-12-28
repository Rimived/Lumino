import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/theme/app_theme.dart';
import '../../core/di/providers.dart';
import '../../widgets/common_widgets.dart';
import 'package:go_router/go_router.dart';

class CheckoutScreen extends ConsumerStatefulWidget {
  const CheckoutScreen({super.key});

  @override
  ConsumerState<CheckoutScreen> createState() => _CheckoutScreenState();
}

class _CheckoutScreenState extends ConsumerState<CheckoutScreen> {
  int _step = 0; // 0: shipping, 1: payment, 2: review
  final _paymentMethods = [
    {'id': 'COD', 'name': 'Cash on Delivery', 'icon': Icons.money},
    {'id': 'UPI', 'name': 'UPI Payment', 'icon': Icons.phone_android},
    {'id': 'RAZORPAY', 'name': 'Credit/Debit Card', 'icon': Icons.credit_card},
    {'id': 'NET_BANKING', 'name': 'Net Banking', 'icon': Icons.account_balance},
  ];
  String? _selectedPaymentMethod;
  bool _isPlacingOrder = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(_stepTitles[_step]),
        elevation: 0,
        backgroundColor: Colors.transparent,
        foregroundColor: AppTheme.foreground,
        leading: _step > 0
            ? IconButton(
                icon: const Icon(Icons.arrow_back),
                onPressed: () => setState(() => _step--),
              )
            : null,
      ),
      body: Column(
        children: [
          // Progress Indicator
          Padding(
            padding: const EdgeInsets.all(20),
            child: Row(
              children: [
                _buildStepIndicator(0, 'Shipping'),
                _buildStepConnector(),
                _buildStepIndicator(1, 'Payment'),
                _buildStepConnector(),
                _buildStepIndicator(2, 'Review'),
              ],
            ),
          ),
          Expanded(
            child: _step == 0 ? _buildShippingStep() : _step == 1 ? _buildPaymentStep() : _buildReviewStep(),
          ),
        ],
      ),
      bottomNavigationBar: _step < 2
          ? Padding(
              padding: const EdgeInsets.all(20),
              child: AppButton(
                text: 'Continue',
                onPressed: _step == 0 ? _goToPayment : _goToReview,
              ),
            )
          : Padding(
              padding: const EdgeInsets.all(20),
              child: AppButton(
                text: 'Place Order',
                isLoading: _isPlacingOrder,
                onPressed: _placeOrder,
              ),
            ),
    );
  }

  Widget _buildStepIndicator(int index, String title) {
    final isActive = _step >= index;
    final isCompleted = _step > index;
    return Expanded(
      child: Column(
        children: [
          Container(
            width: 32,
            height: 32,
            decoration: BoxDecoration(
              color: isCompleted
                  ? AppTheme.primary
                  : isActive
                      ? AppTheme.primary.withOpacity(0.1)
                      : AppTheme.muted,
              shape: BoxShape.circle,
            ),
            child: Center(
              child: isCompleted
                  ? const Icon(Icons.check, color: Colors.white, size: 16)
                  : Text(
                      '${index + 1}',
                      style: TextStyle(
                        color: isActive
                            ? AppTheme.primary
                            : AppTheme.mutedForeground,
                        fontWeight: FontWeight.bold,
                        fontSize: 12,
                      ),
                    ),
            ),
          ),
          const SizedBox(height: 8),
          Text(
            title,
            style: TextStyle(
              fontFamily: 'Montserrat',
              fontSize: 12,
              fontWeight: FontWeight.w500,
              color: isActive
                  ? AppTheme.primary
                  : AppTheme.mutedForeground,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStepConnector() {
    return Expanded(
      child: Container(
        height: 2,
        color: _step > 0 ? AppTheme.primary : AppTheme.border,
        margin: const EdgeInsets.symmetric(horizontal: 8),
      ),
    );
  }

  Widget _buildShippingStep() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Shipping Address',
            style: TextStyle(
              fontFamily: 'Montserrat',
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: AppTheme.foreground,
            ),
          ),
          const SizedBox(height: 20),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'John Doe',
                    style: TextStyle(
                      fontFamily: 'Montserrat',
                      fontSize: 16,
                      fontWeight: FontWeight.w600,
                      color: AppTheme.foreground,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    '123 Main Street, Mumbai, Maharashtra - 400001',
                    style: TextStyle(
                      fontFamily: 'Montserrat',
                      fontSize: 14,
                      color: AppTheme.mutedForeground,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      const Icon(Icons.phone,
                          size: 16, color: AppTheme.mutedForeground),
                      const SizedBox(width: 8),
                      const Text(
                        '+91 98765 43210',
                        style: TextStyle(
                          fontFamily: 'Montserrat',
                          fontSize: 14,
                          color: AppTheme.mutedForeground,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            const Text(
              'Delivery Options',
              style: TextStyle(
                fontFamily: 'Montserrat',
                fontSize: 16,
                fontWeight: FontWeight.bold,
                color: AppTheme.foreground,
              ),
            ),
            const SizedBox(height: 12),
            _buildDeliveryOption(
              'Standard Delivery',
              '3-5 business days',
              'Free',
              true,
            ),
            _buildDeliveryOption(
              'Express Delivery',
              '1-2 business days',
              '\$5.00',
              false,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDeliveryOption(String title, String time, String price, bool selected) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      decoration: BoxDecoration(
        color: selected ? AppTheme.primary.withOpacity(0.05) : Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: selected ? AppTheme.primary : AppTheme.border,
        ),
      ),
      child: RadioListTile<String>(
        title: Text(
          title,
          style: const TextStyle(
            fontFamily: 'Montserrat',
            fontSize: 14,
            fontWeight: FontWeight.w600,
            color: AppTheme.foreground,
          ),
        ),
        subtitle: Text(
          '$time  •  $price',
          style: TextStyle(
            fontFamily: 'Montserrat',
            fontSize: 12,
            color: AppTheme.mutedForeground,
          ),
        ),
        value: title,
        groupValue: selected ? title : '',
        onChanged: (value) {},
        controlAffinity: ListTileControlAffinity.leading,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      ),
    );
  }

  Widget _buildPaymentStep() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Payment Method',
            style: TextStyle(
              fontFamily: 'Montserrat',
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: AppTheme.foreground,
            ),
          ),
          const SizedBox(height: 20),
          ..._paymentMethods.map((method) => _buildPaymentOption(method)),
        ],
      ),
    );
  }

  Widget _buildPaymentOption(Map<String, dynamic> method) {
    final isSelected = _selectedPaymentMethod == method['id'];
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      decoration: BoxDecoration(
        color: isSelected ? AppTheme.primary.withOpacity(0.05) : Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: isSelected ? AppTheme.primary : AppTheme.border,
        ),
      ),
      child: RadioListTile<String>(
        title: Row(
          children: [
            Icon(method['icon'] as IconData,
                size: 20, color: AppTheme.primary),
            const SizedBox(width: 12),
            Text(
              method['name'] as String,
              style: const TextStyle(
                fontFamily: 'Montserrat',
                fontSize: 14,
                fontWeight: FontWeight.w600,
                color: AppTheme.foreground,
              ),
            ),
          ],
        ),
        value: method['id'] as String,
        groupValue: _selectedPaymentMethod,
        onChanged: (value) => setState(() => _selectedPaymentMethod = value),
        controlAffinity: ListTileControlAffinity.leading,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      ),
    );
  }

  Widget _buildReviewStep() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Review Your Order',
            style: TextStyle(
              fontFamily: 'Montserrat',
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: AppTheme.foreground,
            ),
          ),
          const SizedBox(height: 20),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Order Summary',
                    style: TextStyle(
                      fontFamily: 'Montserrat',
                      fontSize: 14,
                      fontWeight: FontWeight.w600,
                      color: AppTheme.mutedForeground,
                    ),
                  ),
                  const SizedBox(height: 12),
                  _buildReviewRow('Items', '3 items'),
                  _buildReviewRow('Subtotal', '\$129.97'),
                  _buildReviewRow('Shipping', 'Free'),
                  _buildReviewRow('Tax', '\$0.00'),
                  const Divider(height: 24),
                  _buildReviewRow('Total', '\$129.97', isTotal: true),
                  const SizedBox(height: 16),
                  _buildReviewRow('Payment Method',
                      _selectedPaymentMethod ?? 'Not selected'),
                  const SizedBox(height: 16),
                  _buildReviewRow('Shipping Address',
                      '123 Main Street, Mumbai, Maharashtra - 400001'),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildReviewRow(String label, String value, {bool isTotal = false}) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: TextStyle(
              fontFamily: 'Montserrat',
              fontSize: 14,
              color: isTotal ? AppTheme.foreground : AppTheme.mutedForeground,
              fontWeight: isTotal ? FontWeight.bold : FontWeight.normal,
            ),
          ),
          Text(
            value,
            style: TextStyle(
              fontFamily: 'Montserrat',
              fontSize: 14,
              fontWeight: FontWeight.bold,
              color: isTotal ? AppTheme.primary : AppTheme.foreground,
            ),
          ),
        ],
      ),
    );
  }

  List<String> get _stepTitles => ['Shipping', 'Payment', 'Review Order'];

  void _goToPayment() {
    if (_selectedPaymentMethod == null && _step == 1) return;
    setState(() => _step = 1);
  }

  void _goToReview() {
    if (_selectedPaymentMethod == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Please select a payment method'),
          backgroundColor: AppTheme.destructive,
        ),
      );
      return;
    }
    setState(() => _step = 2);
  }

  Future<void> _placeOrder() async {
    setState(() => _isPlacingOrder = true);
    await Future.delayed(const Duration(seconds: 2));
    setState(() => _isPlacingOrder = false);
    if (mounted) {
      context.go('/');
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Order placed successfully!'),
          backgroundColor: AppTheme.success,
        ),
      );
    }
  }
}
