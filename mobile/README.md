# Lumina Commerce Mobile

Flutter mobile application for Lumina Commerce e-commerce platform. Supports both Android and iOS.

## Getting Started

### Prerequisites

- Flutter SDK (3.3.0 or higher)
- Dart SDK (3.3.0 or higher)
- Android Studio / Xcode
- Java 17+

### Installation

1. Clone the repository
2. Navigate to the mobile directory:
   ```bash
   cd mobile
   ```
3. Get dependencies:
   ```bash
   flutter pub get
   ```
4. Run the app:
   ```bash
   flutter run
   ```

### Project Structure

```
mobile/
├── lib/
│   ├── core/
│   │   ├── theme/          # App theme (colors, typography)
│   │   ├── network/        # Dio API client with interceptors
│   │   ├── storage/        # Secure storage (tokens, user info)
│   │   └── di/             # Riverpod providers
│   ├── features/
│   │   ├── auth/           # Login, register, OTP
│   │   ├── home/           # Home screen
│   │   ├── product/        # Product detail
│   │   ├── cart/           # Shopping cart
│   │   ├── checkout/       # Checkout flow
│   │   ├── profile/        # User profile
│   │   ├── orders/         # Order tracking
│   │   └── wishlist/       # Wishlist
│   ├── models/             # Data models
│   ├── services/           # API services
│   ├── widgets/            # Reusable widgets
│   └── navigation/         # GoRouter navigation
├── android/                # Android project
├── ios/                    # iOS project
└── pubspec.yaml
```

### Design System

The mobile app follows the same design system as the web storefront:

- **Primary**: `#1C1917` (near-black)
- **Accent**: `#A16207` (gold/amber)
- **Typography**: Cormorant (headings), Montserrat (body)
- **Theme**: Light + Dark mode support

### Features

- Splash screen & onboarding
- Login, registration & OTP verification
- Product discovery with search & filters
- Product details with image gallery & variants
- Shopping cart (add, update, remove)
- Multi-step checkout (shipping → payment → review)
- Order tracking
- Profile management
- Push notifications (Firebase)
- Wishlist

### API Integration

The app connects to the Java Spring Boot backend via Dio with:
- JWT authentication with automatic token refresh
- Request/response logging
- Error handling with standardized response format
- Secure token storage (Flutter Secure Storage)

### Screenshots

Coming soon.

## License

MIT License