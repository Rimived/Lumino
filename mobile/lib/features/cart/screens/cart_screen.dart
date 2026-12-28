import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:cached_network_image/cached_network_image.dart';
import '../../core/theme/app_theme.dart';
import '../../core/di/providers.dart';
import '../../widgets/common_widgets.dart';
import '../../models/data_models.dart';
import 'package:go_router/go_router.dart';

class CartScreen extends ConsumerStatefulWidget {
  const CartScreen({super.key});

  @override
  ConsumerState<CartScreen> createState() => _CartScreenState();
}

class _CartScreenState extends ConsumerState<CartScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      ref.read(cartProvider.notifier).refresh();
    });
  }

  @override
  Widget build(BuildContext context) {
    final cartAsync = ref.watch(cartProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Shopping Cart'),
        elevation: 0,
        backgroundColor: Colors.transparent,
        foregroundColor: AppTheme.foreground,
      ),
      body: cartAsync.when(
        data: (cart) {
          if (cart == null || cart.itemCount == 0) {
            return EmptyStateWidget(
              icon: Icons.shopping_cart_outlined,
              title: 'Your Cart is Empty',
              subtitle: 'Looks like you haven\'t added anything to your cart yet.',
              buttonText: 'Start Shopping',
              onButtonPressed: () => context.go('/'),
            );
          }
          return Column(
            children: [
              Expanded(
                child: ListView.builder(
                  padding: const EdgeInsets.all(16),
                  itemCount: cart.items.length,
                  itemBuilder: (context, index) {
                    final item = cart.items[index];
                    return _buildCartItem(context, item);
                  },
                ),
              ),
              _buildOrderSummary(context, cart),
            ],
          );
        },
        loading: () => const LoadingWidget(),
        error: (error, stack) => ErrorWidget(
          message: error.toString(),
          onRetry: () => ref.read(cartProvider.notifier).refresh(),
        ),
      ),
    );
  }

  Widget _buildCartItem(BuildContext context, CartItem item) {
    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            // Product Image
            Container(
              width: 80,
              height: 80,
              decoration: BoxDecoration(
                color: AppTheme.muted,
                borderRadius: BorderRadius.circular(12),
              ),
              child: item.productImageUrl != null
                  ? CachedNetworkImage(
                      imageUrl: item.productImageUrl!,
                      fit: BoxFit.cover,
                    )
                  : const Icon(Icons.image, color: AppTheme.mutedForeground),
            ),
            const SizedBox(width: 16),
            // Product Info
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    item.productName,
                    style: const TextStyle(
                      fontFamily: 'Montserrat',
                      fontSize: 14,
                      fontWeight: FontWeight.w600,
                      color: AppTheme.foreground,
                    ),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                  if (item.variantName != null && item.variantName!.isNotEmpty)
                    Padding(
                      padding: const EdgeInsets.only(top: 4),
                      child: Text(
                        item.variantName!,
                        style: TextStyle(
                          fontFamily: 'Montserrat',
                          fontSize: 12,
                          color: AppTheme.mutedForeground,
                        ),
                      ),
                    ),
                  const SizedBox(height: 8),
                  if (!item.inStock)
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 8,
                        vertical: 4,
                      ),
                      decoration: BoxDecoration(
                        color: AppTheme.destructive.withOpacity(0.1),
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: const Text(
                        'Out of Stock',
                        style: TextStyle(
                          color: AppTheme.destructive,
                          fontSize: 10,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                ],
              ),
            ),
            // Price & Quantity
            Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Text(
                  '\$${(item.unitPrice * item.quantity).toStringAsFixed(2)}',
                  style: const TextStyle(
                    fontFamily: 'Montserrat',
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                    color: AppTheme.primary,
                  ),
                ),
                const SizedBox(height: 16),
                Container(
                  decoration: BoxDecoration(
                    color: AppTheme.card,
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: AppTheme.border),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      IconButton(
                        icon: const Icon(Icons.remove,
                            color: AppTheme.primary),
                        onPressed: item.quantity > 1 && item.inStock
                            ? () => _updateQuantity(item, item.quantity - 1)
                            : null,
                      ),
                      Text(
                        '${item.quantity}',
                        style: const TextStyle(
                          fontFamily: 'Montserrat',
                          fontSize: 14,
                          fontWeight: FontWeight.w600,
                          color: AppTheme.foreground,
                        ),
                      ),
                      IconButton(
                        icon: const Icon(Icons.add, color: AppTheme.primary),
                        onPressed: item.inStock
                            ? () => _updateQuantity(item, item.quantity + 1)
                            : null,
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 8),
                IconButton(
                  icon: const Icon(Icons.delete_outline,
                      color: AppTheme.destructive),
                  onPressed: () => _removeItem(item),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildOrderSummary(BuildContext context, Cart cart) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: AppTheme.card,
        border: Border(
          top: BorderSide(color: AppTheme.border),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Order Summary',
            style: TextStyle(
              fontFamily: 'Montserrat',
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: AppTheme.foreground,
            ),
          ),
          const SizedBox(height: 16),
          _buildSummaryRow('Subtotal', '\$${cart.subtotal.toStringAsFixed(2)}'),
          if (cart.discountAmount > 0)
            _buildSummaryRow(
              'Discount',
              '- \$${cart.discountAmount.toStringAsFixed(2)}',
              color: AppTheme.success,
            ),
          _buildSummaryRow(
            'Shipping',
            cart.subtotal >= 50 ? 'Free' : '\$5.00',
            color: cart.subtotal >= 50 ? AppTheme.success : AppTheme.mutedForeground,
          ),
          _buildSummaryRow('Tax', '\$0.00'),
          const Divider(height: 24),
          _buildSummaryRow(
            'Total',
            '\$${cart.finalTotal.toStringAsFixed(2)}',
            isTotal: true,
          ),
          const SizedBox(height: 16),
          AppButton(
            text: 'Proceed to Checkout',
            onPressed: () => context.go('/checkout'),
          ),
        ],
      ),
    );
  }

  Widget _buildSummaryRow(String label, String value,
      {bool isTotal = false, Color? color}) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: TextStyle(
              fontFamily: 'Montserrat',
              fontSize: 14,
              color: isTotal
                  ? AppTheme.foreground
                  : AppTheme.mutedForeground,
              fontWeight: isTotal ? FontWeight.bold : FontWeight.normal,
            ),
          ),
          Text(
            value,
            style: TextStyle(
              fontFamily: 'Montserrat',
              fontSize: 14,
              fontWeight: FontWeight.bold,
              color: color ?? AppTheme.foreground,
            ),
          ),
        ],
      ),
    );
  }

  Future<void> _updateQuantity(CartItem item, int newQuantity) async {
    final success = await ref
        .read(cartProvider.notifier)
        .updateQuantity(item.id, newQuantity);
    if (!success && mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Failed to update quantity'),
          backgroundColor: AppTheme.destructive,
        ),
      );
    }
  }

  Future<void> _removeItem(CartItem item) async {
    final success = await ref.read(cartProvider.notifier).removeItem(item.id);
    if (!success && mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Failed to remove item'),
          backgroundColor: AppTheme.destructive,
        ),
      );
    }
  }
}
