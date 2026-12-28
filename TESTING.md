# Testing Documentation - Lumina Commerce

This document covers the testing strategy, test suites, and how to run tests across all platforms.

## Testing Strategy

### Test Pyramid

```
        /\
       /  \      E2E Tests (Cypress/Playwright)
      /    \     ~5% of tests
     /______\
    /        \   Integration Tests
   /          \  ~20% of tests
  /____________\
 /              \ Unit Tests
/                \ ~75% of tests
```

### Test Categories

1. **Unit Tests** - Individual components, services, utilities
2. **Integration Tests** - API endpoints, database interactions, service communication
3. **End-to-End Tests** - Complete user journeys across the application

## Backend Testing (Java 21 + JUnit 5)

### Location: `ecommerce-platform/backend/src/test/`

### Test Structure
```
src/test/java/com/lumina/
├── service/
│   ├── AuthServiceTest.java
│   ├── ProductServiceTest.java
│   └── OrderServiceTest.java
├── controller/
│   └── AuthControllerTest.java
└── repository/
    └── UserRepositoryTest.java
```

### Running Backend Tests

```bash
cd ecommerce-platform/backend

# Run all tests
mvn test

# Run specific test class
mvn test -Dtest=AuthServiceTest

# Run with coverage report
mvn test jacoco:report

# Run tests for specific profile
mvn test -Dspring.profiles.active=test
```

### Test Categories in Backend

| Test Class | Coverage | Description |
|------------|----------|-------------|
| AuthServiceTest | Authentication | Registration, login, token refresh |
| ProductServiceTest | Product Management | CRUD, search, featured products |
| OrderServiceTest | Order Management | Checkout, cancellation, status |
| AuthControllerTest | API Layer | Controller endpoint validation |
| UserRepositoryTest | Database | JPA entity persistence |

## Web Frontend Testing (Next.js + Vitest + React Testing Library)

### Location: `ecommerce-platform/web/src/__tests__/`

### Test Structure
```
src/__tests__/
├── components/
│   ├── button.test.tsx
│   ├── card.test.tsx
│   └── product-card.test.tsx
├── services/
│   └── auth.test.ts
└── integration/
    └── checkout.integration.test.ts
```

### Running Web Tests

```bash
cd ecommerce-platform/web

# Install dependencies
npm install

# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run with coverage
npm test -- --coverage

# Type check
npm run type-check

# Lint
npm run lint
```

### Test Categories in Web

| Test File | Coverage | Description |
|-----------|----------|-------------|
| button.test.tsx | UI Component | Rendering, click handlers, variants |
| card.test.tsx | UI Component | Card layout, children rendering |
| product-card.test.tsx | UI Component | Product display, click handlers |
| auth.test.ts | Service Layer | Login, register, profile API calls |
| checkout.integration.test.ts | Integration | Checkout flow, Razorpay, order management |

## Mobile Testing (Flutter)

### Location: `ecommerce-platform/mobile/test/`

### Test Structure
```
test/
├── unit/
│   └── data_models_test.dart
├── widget/
│   └── common_widgets_test.dart
└── integration/
    └── app_integration_test.dart
```

### Running Mobile Tests

```bash
cd ecommerce-platform/mobile

# Install dependencies
flutter pub get

# Run all tests
flutter test

# Run unit tests only
flutter test test/unit/

# Run widget tests only
flutter test test/widget/

# Run integration tests
flutter test test/integration/

# Run with coverage
flutter test --coverage

# Analyze code
flutter analyze
```

### Test Categories in Mobile

| Test File | Coverage | Description |
|-----------|----------|-------------|
| data_models_test.dart | Unit | Product, CartItem, Order, Address, Coupon models |
| common_widgets_test.dart | Widget | AppButton, PriceChip, AppTextField, ProductCard |
| app_integration_test.dart | Integration | App launch, navigation, auth flow, product grid |

## End-to-End Testing (E2E)

### Location: `ecommerce-platform/web/e2e/`

### Tools
- Playwright for browser automation
- Tests run in CI on every push

### Sample E2E Test Flow

```
1. User visits homepage
2. User searches for a product
3. User adds product to cart
4. User proceeds to checkout
5. User selects payment method
6. User completes payment
7. Order confirmation page displays
```

### Running E2E Tests

```bash
cd ecommerce-platform/web

# Install Playwright browsers
npx playwright install

# Run E2E tests
npx playwright test

# Run with UI mode
npx playwright test --ui
```

## CI/CD Pipeline

### Location: `.github/workflows/ci-cd.yml`

### Pipeline Stages

| Stage | Description | Trigger |
|-------|-------------|---------|
| backend-test | Java unit + integration tests | Push/PR |
| web-test | React unit tests, type check, lint, build | Push/PR |
| mobile-test | Flutter unit + widget tests, analyze | Push/PR |
| docker-build | Build and push Docker images | Push to main |
| deploy | Deploy to production | Push to main |

### Required Secrets

Configure in GitHub Settings > Secrets:

| Secret | Description |
|--------|-------------|
| NEXT_PUBLIC_API_URL | Backend API URL |
| NEXT_PUBLIC_SITE_URL | Frontend site URL |
| JWT_SECRET | JWT signing secret |
| AWS_ACCESS_KEY_ID | AWS access key |
| AWS_SECRET_ACCESS_KEY | AWS secret key |
| RAZORPAY_KEY_ID | Razorpay key ID |
| RAZORPAY_KEY_SECRET | Razorpay key secret |
| REDIS_PASSWORD | Redis password |
| POSTGRES_PASSWORD | PostgreSQL password |

## Writing Tests

### Backend Test Example

```java
@Test
@DisplayName("Should register new user successfully")
void register_NewUser_ReturnsAuthResponse() {
    when(userRepository.existsByEmail("john@example.com")).thenReturn(false);
    when(passwordEncoder.encode("password123")).thenReturn("encodedPassword");
    when(userRepository.save(any(User.class))).thenReturn(testUser);

    RegisterRequest request = new RegisterRequest();
    request.setEmail("john@example.com");
    request.setPassword("password123");

    AuthResponse response = authService.register(request);

    assertNotNull(response);
    assertEquals("john@example.com", response.getEmail());
    verify(userRepository).save(any(User.class));
}
```

### Web Test Example

```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { Button } from "@/components/ui/button";

describe("Button Component", () => {
  it("calls onClick handler when clicked", () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    fireEvent.click(screen.getByRole("button", { name: /click me/i }));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

### Mobile Test Example

```dart
testWidgets('renders button with text', (WidgetTester tester) async {
  await tester.pumpWidget(
    MaterialApp(
      home: Scaffold(body: AppButton(text: 'Test', onPressed: () {})),
    ),
  );
  expect(find.text('Test'), findsOneWidget);
});
```

## Test Coverage Requirements

| Platform | Minimum Coverage | Target |
|----------|-----------------|--------|
| Backend | 80% | 90% |
| Web Frontend | 70% | 85% |
| Mobile | 70% | 85% |

## Running All Tests

```bash
# From repository root
cd ecommerce-platform

# Backend
cd backend && mvn test

# Web
cd ../web && npm test

# Mobile
cd ../mobile && flutter test
```

## Continuous Integration

Tests run automatically on every push and pull request via GitHub Actions. Failed tests block deployment to production.
