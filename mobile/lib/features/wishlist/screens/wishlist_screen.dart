import 'package:flutter/material.dart';
import '../../core/theme/app_theme.dart';
import '../../widgets/common_widgets.dart';
import 'package:go_router/go_router.dart';

class WishlistScreen extends StatelessWidget {
  const WishlistScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Wishlist'),
        elevation: 0,
        backgroundColor: Colors.transparent,
        foregroundColor: AppTheme.foreground,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => context.pop(),
        ),
      ),
      body: EmptyStateWidget(
        icon: Icons.favorite_outline,
        title: 'Your Wishlist is Empty',
        subtitle: 'Save items you love for later.',
        buttonText: 'Start Shopping',
        onButtonPressed: () => context.go('/'),
      ),
    );
  }
}
