import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/theme/app_theme.dart';
import '../../core/di/providers.dart';
import '../../widgets/common_widgets.dart';
import '../../services/shipping_service.dart';
import 'package:go_router/go_router.dart';

class ShippingTrackingScreen extends ConsumerStatefulWidget {
  final int orderId;

  const ShippingTrackingScreen({super.key, required this.orderId});

  @override
  ConsumerState<ShippingTrackingScreen> createState() => _ShippingTrackingScreenState();
}

class _ShippingTrackingScreenState extends ConsumerState<ShippingTrackingScreen> {
  final shippingService = ShippingService();
  Map<String, dynamic>? trackingInfo;
  bool isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadTrackingInfo();
  }

  Future<void> _loadTrackingInfo() async {
    try {
      final info = await shippingService.getTrackingInfo(widget.orderId);
      setState(() {
        trackingInfo = info;
        isLoading = false;
      });
    } catch (e) {
      setState(() => isLoading = false);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(e.toString()),
            backgroundColor: AppTheme.destructive,
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Order Tracking'),
        elevation: 0,
        backgroundColor: Colors.transparent,
        foregroundColor: AppTheme.foreground,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => context.pop(),
        ),
      ),
      body: isLoading
          ? const LoadingWidget()
          : trackingInfo == null
              ? EmptyStateWidget(
                  icon: Icons.local_shipping,
                  title: 'Tracking Information Unavailable',
                  subtitle: 'We couldn\'t find tracking details for this order.',
                  buttonText: 'Back to Orders',
                  onButtonPressed: () => context.go('/orders'),
                )
              : _buildTrackingView(context),
    );
  }

  Widget _buildTrackingView(BuildContext context) {
    final status = trackingInfo?['status'] ?? 'pending';
    final carrier = trackingInfo?['carrier'] ?? '';
    final trackingNumber = trackingInfo?['trackingNumber'] ?? '';
    final estimatedDelivery = trackingInfo?['estimatedDelivery'] ?? '';
    final events = trackingInfo?['events'] ?? [];

    return SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Order Status Card
          Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'Order #${widget.orderId}',
                        style: const TextStyle(
                          fontFamily: 'Montserrat',
                          fontSize: 18,
                          fontWeight: FontWeight.bold,
                          color: AppTheme.foreground,
                        ),
                      ),
                      _buildStatusBadge(status),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      const Icon(Icons.local_shipping,
                          size: 20, color: AppTheme.mutedForeground),
                      const SizedBox(width: 8),
                      Text(
                        carrier.isNotEmpty ? carrier : 'Standard Shipping',
                        style: TextStyle(
                          fontFamily: 'Montserrat',
                          fontSize: 14,
                          color: AppTheme.mutedForeground,
                        ),
                      ),
                      const Spacer(),
                      if (trackingNumber.isNotEmpty)
                        Text(
                          'Tracking: $trackingNumber',
                          style: const TextStyle(
                            fontFamily: 'Montserrat',
                            fontSize: 12,
                            fontWeight: FontWeight.w500,
                            color: AppTheme.primary,
                          ),
                        ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  if (estimatedDelivery.isNotEmpty)
                    Row(
                      children: [
                        const Icon(Icons.calendar_today,
                            size: 16, color: AppTheme.mutedForeground),
                        const SizedBox(width: 8),
                        Text(
                          'Estimated Delivery: $estimatedDelivery',
                          style: const TextStyle(
                            fontFamily: 'Montserrat',
                            fontSize: 14,
                            color: AppTheme.foreground,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ],
                    ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 24),
          // Tracking Events
          const Text(
            'Tracking History',
            style: TextStyle(
              fontFamily: 'Montserrat',
              fontSize: 16,
              fontWeight: FontWeight.w600,
              color: AppTheme.foreground,
            ),
          ),
          const SizedBox(height: 16),
          ...events.asMap().entries.map((entry) {
            final index = entry.key;
            final event = entry.value;
            final isLast = index == events.length - 1;
            return _buildTrackingEvent(event, isLast);
          }).toList(),
          const SizedBox(height: 24),
          // Actions
          Row(
            children: [
              Expanded(
                child: AppButton(
                  text: 'Schedule Pickup',
                  onPressed: () {},
                  isOutline: true,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: AppButton(
                  text: 'Generate Label',
                  onPressed: () {},
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildStatusBadge(String status) {
    Color color;
    String label;
    switch (status.toLowerCase()) {
      case 'delivered':
        color = AppTheme.success;
        label = 'Delivered';
        break;
      case 'shipped':
        color = AppTheme.primary;
        label = 'Shipped';
        break;
      case 'processing':
        color = AppTheme.warning;
        label = 'Processing';
        break;
      case 'cancelled':
        color = AppTheme.destructive;
        label = 'Cancelled';
        break;
      default:
        color = AppTheme.mutedForeground;
        label = status;
    }
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: color),
      ),
      child: Text(
        label,
        style: TextStyle(
          color: color,
          fontSize: 11,
          fontWeight: FontWeight.w600,
          fontFamily: 'Montserrat',
        ),
      ),
    );
  }

  Widget _buildTrackingEvent(Map<String, dynamic> event, bool isLast) {
    final status = event['status'] ?? '';
    final date = event['date'] ?? '';
    final location = event['location'] ?? '';
    final description = event['description'] ?? '';

    return Container(
      margin: const EdgeInsets.only(bottom: 20),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Timeline connector
          Container(
            width: 2,
            height: isLast ? 30 : 60,
            color: isLast ? AppTheme.success : AppTheme.border,
            margin: const EdgeInsets.only(left: 10, top: 10),
          ),
          // Event marker
          Container(
            width: 20,
            height: 20,
            decoration: BoxDecoration(
              color: isLast ? AppTheme.success : AppTheme.primary,
              shape: BoxShape.circle,
              border: Border.all(color: Colors.white, width: 2),
            ),
            child: const Icon(Icons.check, size: 12, color: Colors.white),
          ),
          // Event details
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  status,
                  style: const TextStyle(
                    fontFamily: 'Montserrat',
                    fontSize: 14,
                    fontWeight: FontWeight.w600,
                    color: AppTheme.foreground,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  description,
                  style: const TextStyle(
                    fontFamily: 'Montserrat',
                    fontSize: 12,
                    color: AppTheme.mutedForeground,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  '$date  •  $location',
                  style: const TextStyle(
                    fontFamily: 'Montserrat',
                    fontSize: 11,
                    color: AppTheme.mutedForeground,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
