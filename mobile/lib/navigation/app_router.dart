import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/di/providers.dart';
import '../../features/auth/screens/login_screen.dart';
import '../../features/auth/screens/register_screen.dart';
import '../../features/auth/screens/otp_screen.dart';
import '../../features/home/screens/home_screen.dart';
import '../../features/product/screens/product_detail_screen.dart';
import '../../features/cart/screens/cart_screen.dart';
import '../../features/checkout/screens/checkout_screen.dart';
import '../../features/profile/screens/profile_screen.dart';
import '../../features/profile/screens/notifications_screen.dart';
import '../../features/orders/screens/order_tracking_screen.dart';
import '../../features/orders/screens/shipping_tracking_screen.dart';
import '../../features/wishlist/screens/wishlist_screen.dart';
import '../theme/app_theme.dart';

class AppRouter {
  static GoRouter createRouter(WidgetRef ref) {
    return GoRouter(
      initialLocation: '/',
      redirect: (context, state) async {
        final isAuthenticated = ref.read(authProvider).value != null;
        final isLoggingIn = state.location == '/login';
        final isRegistering = state.location == '/register';

        if (!isAuthenticated && isLoggingIn == false && isRegistering == false) {
          // Check if it's a public route
          final publicRoutes = ['/login', '/register', '/otp', '/'];
          if (!publicRoutes.contains(state.location)) {
            return '/login';
          }
        }

        if (isAuthenticated && (isLoggingIn || isRegistering)) {
          return '/';
        }

        return null;
      },
      routes: [
        GoRoute(
          path: '/',
          builder: (context, state) => const HomeScreen(),
        ),
        GoRoute(
          path: '/login',
          builder: (context, state) => const LoginScreen(),
        ),
        GoRoute(
          path: '/register',
          builder: (context, state) => const RegisterScreen(),
        ),
        GoRoute(
          path: '/otp',
          builder: (context, state) => const OTPScreen(),
        ),
        GoRoute(
          path: '/product/:slug',
          builder: (context, state) {
            final slug = state.pathParameters['slug']!;
            return ProductDetailScreen(slug: slug);
          },
        ),
        GoRoute(
          path: '/cart',
          builder: (context, state) => const CartScreen(),
        ),
        GoRoute(
          path: '/checkout',
          builder: (context, state) => const CheckoutScreen(),
        ),
        GoRoute(
          path: '/profile',
          builder: (context, state) => const ProfileScreen(),
        ),
        GoRoute(
          path: '/notifications',
          builder: (context, state) => const NotificationsScreen(),
        ),
        GoRoute(
          path: '/orders/:orderId/tracking',
          builder: (context, state) {
            final orderId = int.parse(state.pathParameters['orderId']!);
            return OrderTrackingScreen(orderId: orderId);
          },
        ),
        GoRoute(
          path: '/shipping/:orderId/tracking',
          builder: (context, state) {
            final orderId = int.parse(state.pathParameters['orderId']!);
            return ShippingTrackingScreen(orderId: orderId);
          },
        ),
        GoRoute(
          path: '/wishlist',
          builder: (context, state) => const WishlistScreen(),
        ),
      ],
    );
  }
}
