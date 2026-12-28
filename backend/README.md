# Lumina Commerce Backend

Premium E-commerce Platform Backend built with Java 21, Spring Boot 3.4, and PostgreSQL.

## Technology Stack

| Component | Technology |
|-----------|-----------|
| Language | Java 21 (LTS) |
| Framework | Spring Boot 3.4.0 |
| Database | PostgreSQL 16 |
| Cache | Redis 7 |
| ORM | Spring Data JPA / Hibernate |
| Migration | Flyway |
| Security | Spring Security + JWT |
| Password Hashing | BCrypt |
| API Documentation | SpringDoc OpenAPI / Swagger |
| Object Storage | AWS S3 |
| Payment | Razorpay |
| Build | Maven |
| Container | Docker |

## Project Structure

```
backend/
├── src/main/java/com/lumina/
│   ├── EcommerceApplication.java
│   ├── config/           # Security, OpenAPI, Cache, JPA Auditing
│   ├── controller/       # REST Controllers (Auth, User, Product, Cart, Order, Payment, Coupon, Notification, Admin)
│   ├── dto/              # Request/Response DTOs with validation
│   ├── entity/           # JPA Entities (20 entities)
│   ├── exception/        # Global exception handling
│   ├── mapper/           # Entity-DTO mapping (MapStruct)
│   ├── repository/       # Spring Data JPA Repositories (16 repositories)
│   ├── security/         # JWT utilities, filters, auth entry point
│   └── service/          # Business logic services (10 services)
├── src/main/resources/
│   ├── application.yml
│   ├── application-prod.yml
│   └── db/migration/
│       └── V1__Initial_Schema.sql
├── Dockerfile
├── pom.xml
└── .env.example
```

## API Endpoints

### Authentication
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/v1/auth/register` | Register new user | Public |
| POST | `/api/v1/auth/login` | Login & get JWT tokens | Public |
| POST | `/api/v1/auth/refresh` | Refresh access token | Public |

### User
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/user/profile` | Get user profile | Customer |
| PUT | `/api/v1/user/profile` | Update user profile | Customer |
| GET | `/api/v1/user/addresses` | List addresses | Customer |
| POST | `/api/v1/user/addresses` | Add address | Customer |
| PUT | `/api/v1/user/addresses/{id}` | Update address | Customer |
| DELETE | `/api/v1/user/addresses/{id}` | Delete address | Customer |
| GET | `/api/v1/user/addresses/default` | Get default address | Customer |

### Products
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/products` | List products (search, filter, paginate) | Public |
| GET | `/api/v1/products/featured` | Featured products | Public |
| GET | `/api/v1/products/bestsellers` | Bestseller products | Public |
| GET | `/api/v1/products/new-arrivals` | New arrivals | Public |
| GET | `/api/v1/products/{slug}` | Get product details | Public |
| GET | `/api/v1/products/categories` | List categories | Public |
| GET | `/api/v1/products/brands` | List brands | Public |
| POST | `/api/v1/products` | Create product | Admin |
| PUT | `/api/v1/products/{id}` | Update product | Admin |
| DELETE | `/api/v1/products/{id}` | Delete product | Super Admin |

### Cart
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/cart` | Get cart | Customer/Guest |
| POST | `/api/v1/cart/add` | Add item to cart | Customer/Guest |
| PUT | `/api/v1/cart/items/{id}` | Update cart item | Customer/Guest |
| DELETE | `/api/v1/cart/items/{id}` | Remove item | Customer/Guest |
| DELETE | `/api/v1/cart` | Clear cart | Customer/Guest |

### Orders
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/v1/orders/checkout` | Checkout cart | Customer |
| GET | `/api/v1/orders/{id}` | Get order details | Customer |
| GET | `/api/v1/orders` | List user orders | Customer |
| POST | `/api/v1/orders/{id}/cancel` | Cancel order | Customer |
| PUT | `/api/v1/admin/orders/{id}/status` | Update order status | Admin |

### Payments
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/v1/payments/razorpay/create/{orderId}` | Create Razorpay order | Customer |
| POST | `/api/v1/payments/razorpay/verify` | Verify Razorpay payment | Customer |
| POST | `/api/v1/payments/admin/refund/{id}` | Process refund | Admin |

### Coupons
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/coupons/validate/{code}` | Validate coupon | Public |
| GET | `/api/v1/coupons` | List coupons | Admin |
| POST | `/api/v1/coupons` | Create coupon | Admin |
| PUT | `/api/v1/coupons/{id}` | Update coupon | Admin |
| DELETE | `/api/v1/coupons/{id}` | Delete coupon | Super Admin |

### Notifications
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/notifications` | List notifications | Customer |
| GET | `/api/v1/notifications/unread-count` | Unread count | Customer |
| POST | `/api/v1/notifications/{id}/read` | Mark as read | Customer |
| POST | `/api/v1/notifications/read-all` | Mark all as read | Customer |

### Admin Dashboard
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/admin/dashboard/overview` | Dashboard metrics | Admin |
| GET | `/api/v1/admin/dashboard/sales` | Sales analytics | Admin |
| GET | `/api/v1/admin/dashboard/best-selling` | Best-selling products | Admin |

## Getting Started

### Prerequisites
- Java 21
- Maven 3.9+
- PostgreSQL 16
- Redis 7

### Local Development

1. Clone the repository
2. Copy `.env.example` to `.env` and fill in your values
3. Start PostgreSQL and Redis (or use docker-compose)
4. Build and run:
   ```bash
   ./mvnw spring-boot:run
   ```
   Or with Maven:
   ```bash
   mvn spring-boot:run
   ```

### Using Docker

```bash
docker-compose up -d
```

This starts PostgreSQL, Redis, and the backend service.

### API Documentation

Swagger UI is available at:
- `http://localhost:8080/swagger-ui.html`
- API docs: `http://localhost:8080/v3/api-docs`

## Security

- JWT authentication with access tokens (15 min expiry) and refresh tokens (7 day expiry)
- BCrypt password hashing (strength 12)
- Role-based access control (CUSTOMER, ADMIN, SUPER_ADMIN)
- Stateless sessions
- CORS configuration
- Rate limiting ready (Redis-backed)
- Input validation via Jakarta Validation

## Database

Flyway manages schema migrations. The initial migration (`V1__Initial_Schema.sql`) creates all 20 tables with proper indexes, foreign keys, and seed data for roles, categories, and brands.

## Testing

```bash
mvn test
```

## License

MIT License