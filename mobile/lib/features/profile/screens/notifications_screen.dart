import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/theme/app_theme.dart';
import '../../core/di/providers.dart';
import '../../widgets/common_widgets.dart';
import '../../models/data_models.dart';
import 'package:go_router/go_router.dart';

class NotificationsScreen extends ConsumerStatefulWidget {
  const NotificationsScreen({super.key});

  @override
  ConsumerState<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends ConsumerState<NotificationsScreen> {
  List<Notification> notifications = [];
  bool isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadNotifications();
  }

  Future<void> _loadNotifications() async {
    // In production, this would call the notification service API
    await Future.delayed(const Duration(seconds: 1));
    setState(() {
      notifications = [
        Notification(
          id: 1,
          type: 'ORDER_CONFIRMED',
          title: 'Order Confirmed',
          content: 'Your order #LUM20261219 has been confirmed and is being processed.',
          isRead: true,
          createdAt: '2026-12-19T10:00:00Z',
        ),
        Notification(
          id: 2,
          type: 'ORDER_SHIPPED',
          title: 'Order Shipped',
          content: 'Your order #LUM20261218 has been shipped and is on its way.',
          isRead: true,
          createdAt: '2026-12-18T14:30:00Z',
        ),
        Notification(
          id: 3,
          type: 'ORDER_DELIVERED',
          title: 'Order Delivered',
          content: 'Your order #LUM20261217 has been delivered successfully.',
          isRead: false,
          createdAt: '2026-12-17T09:15:00Z',
        ),
        Notification(
          id: 4,
          type: 'PROMOTIONAL',
          title: 'Flash Sale: 50% OFF',
          content: 'Don\'t miss our biggest sale of the season! Up to 50% off on all categories.',
          isRead: false,
          createdAt: '2026-12-16T11:00:00Z',
        ),
        Notification(
          id: 5,
          type: 'PAYMENT_SUCCESS',
          title: 'Payment Successful',
          content: 'Your payment of \$129.97 for order #LUM20261216 has been received.',
          isRead: true,
          createdAt: '2026-12-16T08:45:00Z',
        ),
      ];
      isLoading = false;
    });
  }

  Future<void> _markAsRead(Notification notification) async {
    setState(() {
      notification.isRead = true;
    });
    // In production, call API to mark as read
  }

  Future<void> _markAllAsRead() async {
    setState(() {
      for (var n in notifications) {
        n.isRead = true;
      }
    });
  }

  int get unreadCount => notifications.where((n) => !n.isRead).length;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        elevation: 0,
        backgroundColor: Colors.transparent,
        foregroundColor: AppTheme.foreground,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => context.pop(),
        ),
        actions: [
          if (unreadCount > 0)
            TextButton(
              onPressed: _markAllAsRead,
              child: const Text(
                'Mark all as read',
                style: TextStyle(
                  fontFamily: 'Montserrat',
                  fontSize: 12,
                  color: AppTheme.primary,
                ),
              ),
            ),
        ],
      ),
      body: isLoading
          ? const LoadingWidget()
          : notifications.isEmpty
              ? EmptyStateWidget(
                  icon: Icons.notifications_none,
                  title: 'No Notifications',
                  subtitle: 'You\'re all caught up!',
                )
              : RefreshIndicator(
                  onRefresh: _loadNotifications,
                  child: ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: notifications.length,
                    itemBuilder: (context, index) {
                      final notification = notifications[index];
                      return _buildNotificationItem(notification);
                    },
                  ),
                ),
      ),
    );
  }

  Widget _buildNotificationItem(Notification notification) {
    final isRead = notification.isRead;
    IconData iconData;
    Color iconColor;

    switch (notification.type) {
      case 'ORDER_CONFIRMED':
        iconData = Icons.check_circle;
        iconColor = AppTheme.success;
        break;
      case 'ORDER_SHIPPED':
        iconData = Icons.local_shipping;
        iconColor = AppTheme.primary;
        break;
      case 'ORDER_DELIVERED':
        iconData = Icons.done_all;
        iconColor = AppTheme.success;
        break;
      case 'PAYMENT_SUCCESS':
        iconData = Icons.payment;
        iconColor = AppTheme.success;
        break;
      case 'PROMOTIONAL':
        iconData = Icons.local_offer;
        iconColor = AppTheme.accent;
        break;
      default:
        iconData = Icons.notifications;
        iconColor = AppTheme.mutedForeground;
    }

    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      decoration: BoxDecoration(
        color: isRead ? Colors.white : AppTheme.primary.withOpacity(0.05),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: isRead ? AppTheme.border : AppTheme.primary.withOpacity(0.2),
        ),
      ),
      child: ListTile(
        contentPadding: const EdgeInsets.all(16),
        leading: Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(
            color: iconColor.withOpacity(0.1),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Icon(iconData, color: iconColor, size: 20),
        ),
        title: Text(
          notification.title,
          style: TextStyle(
            fontFamily: 'Montserrat',
            fontSize: 14,
            fontWeight: FontWeight.w600,
            color: AppTheme.foreground,
          ),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const SizedBox(height: 4),
            Text(
              notification.content,
              style: TextStyle(
                fontFamily: 'Montserrat',
                fontSize: 13,
                color: AppTheme.mutedForeground,
                height: 1.4,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              _formatDate(notification.createdAt),
              style: const TextStyle(
                fontFamily: 'Montserrat',
                fontSize: 11,
                color: AppTheme.mutedForeground,
              ),
            ),
          ],
        ),
        trailing: !isRead
            ? Container(
                width: 8,
                height: 8,
                decoration: BoxDecoration(
                  color: AppTheme.primary,
                  shape: BoxShape.circle,
                ),
              )
            : null,
        onTap: () {
          if (!isRead) {
            _markAsRead(notification);
          }
          // Navigate based on notification type
          if (notification.type.contains('ORDER')) {
            context.go('/orders');
          }
        },
      ),
    );
  }

  String _formatDate(String dateString) {
    try {
      final date = DateTime.parse(dateString);
      final now = DateTime.now();
      final difference = now.difference(date);

      if (difference.inDays > 0) {
        return '${difference.inDays} day${difference.inDays > 1 ? 's' : ''} ago';
      } else if (difference.inHours > 0) {
        return '${difference.inHours} hour${difference.inHours > 1 ? 's' : ''} ago';
      } else if (difference.inMinutes > 0) {
        return '${difference.inMinutes} min ago';
      } else {
        return 'Just now';
      }
    } catch (e) {
      return dateString;
    }
  }
}
