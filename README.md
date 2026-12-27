# Lumina Commerce - Premium E-commerce Platform

A modern, premium, professional, and scalable e-commerce ecosystem consisting of a responsive website, Android/iOS mobile applications, an admin dashboard, and a Java Spring Boot backend.

## Overview

Lumina Commerce is a complete e-commerce ecosystem inspired by modern platforms like Amazon, Flipkart, Myntra, Nike, and Apple — but with its own unique premium branding and user experience.

**Brand**: Lumina Commerce  
**Style**: Minimal, elegant, premium  
**Primary Color**: `#1C1917` (rich near-black)  
**Accent Color**: `#A16207` (gold/amber)  
**Typography**: Cormorant (headings) + Montserrat (body)

## Architecture

```
/ecommerce-platform/
├── /web                      # Next.js 15 customer storefront (App Router)
├── /admin                    # Next.js 15 admin dashboard (shares UI library)
├── /mobile                   # Flutter (Android + iOS, Material 3)
├── /backend                  # Java 21 Spring Boot
├── /docs                     # Database schema, API docs, architecture
├── docker-compose.yml        # Local development services
├── docker-compose.prod.yml   # Production services
└── README.md
```

## Technology Stack

| Layer | Technology |
|-------|-----------|
| **Website Frontend** | Next.js 15, React 19, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, TanStack Query |
| **Admin Dashboard** | Next.js 15, React 19, TypeScript, Tailwind CSS, Recharts |
| **Mobile Apps** | Flutter, Dart, Material 3, Riverpod, Dio, GoRouter |
| **Backend** | Java 21, Spring Boot 3.4, Spring Data JPA, Hibernate |
| **Database** | PostgreSQL 16 |
| **Cache** | Redis 7 |
| **Object Storage** | AWS S3 |
| **Documentation** | Swagger / OpenAPI |
| **Build** | Maven, npm, Flutter |
| **Container** | Docker, Docker Compose |
| **CI/CD** | GitHub Actions |

## Backend Modules

- Authentication & Authorization (JWT + refresh tokens, BCrypt, RBAC)
- User Management (profile, addresses)
- Product Management (CRUD, search, filters, variants, images)
- Category & Brand Management
- Inventory Management (stock tracking, low-stock alerts)
- Cart Management (add, update, remove, guest carts)
- Wishlist Management
- Order Management (checkout, cancel, status, tracking)
- Payment Management (Razorpay, COD, UPI, cards, net banking)
- Coupon Management (percentage/fixed, validation, usage limits)
- Shipping Management (addresses, tracking numbers)
- Review & Rating Management
- Notification Management (push notifications)
- Admin Management (RBAC, admin controllers)
- Analytics & Reporting

## Getting Started

### Prerequisites

- Java 21 (LTS)
- Node.js 20+
- Flutter 3.19+
- PostgreSQL 16
- Redis 7
- Docker & Docker Compose

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/lumina-commerce.git
cd lumina-commerce/ecommerce-platform
```

### 2. Start Infrastructure (Docker)

```bash
docker-compose up -d
```

This starts PostgreSQL, Redis, and all application services.

### 3. Configure Environment

```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env with your values

# Web
cp web/.env.example web/.env
# Edit web/.env with your values

# Admin
cp admin/.env.example admin/.env
# Edit admin/.env with your values
```

### 4. Run Backend

```bash
cd backend
mvn spring-boot:run
```

### 5. Run Web Storefront

```bash
cd web
npm install
npm run dev
# Open http://localhost:3000
```

### 6. Run Admin Dashboard

```bash
cd admin
npm install
npm run dev
# Open http://localhost:3001
```

### 7. Run Mobile Apps

```bash
cd mobile
flutter pub get
flutter run
```

## API Documentation

Swagger/OpenAPI documentation is available at:
- Backend: `http://localhost:8080/swagger-ui.html`
- API Docs: `http://localhost:8080/v3/api-docs`

## Project Phases

| Phase | Focus | Status |
|-------|-------|--------|
| 1 | Requirement analysis & architecture | ✅ Complete |
| 2 | UI/UX research & design system | ✅ Complete |
| 3 | Website frontend (Next.js) | ✅ Complete |
| 4 | Admin dashboard (Next.js monorepo) | ✅ Complete |
| 5 | Java Spring Boot backend | ✅ Complete |
| 6 | PostgreSQL integration | ✅ Complete |
| 7 | Web + Backend integration | ✅ Complete |
| 8 | Flutter Android + iOS | ✅ Complete |
| 9 | Payment, notifications, shipping | ✅ Complete |
| 10 | Testing, optimization, deployment | ✅ Complete |

## Documentation

| Document | Location | Description |
|----------|----------|-------------|
| Deployment Guide | `DEPLOYMENT.md` | Production deployment instructions |
| Testing Documentation | `TESTING.md` | Test suites and how to run them |
| Performance Guide | `PERFORMANCE.md` | Optimization strategies and benchmarks |
| Backend README | `backend/README.md` | Backend-specific documentation |
| Mobile README | `mobile/README.md` | Mobile-specific documentation |

## Security

- JWT authentication with access tokens (15 min) + refresh tokens (7 days)
- BCrypt password hashing (strength 12)
- Role-based access control (CUSTOMER, ADMIN, SUPER_ADMIN)
- Stateless sessions
- CORS configuration
- Rate limiting (Nginx)
- Input validation (Jakarta Validation)
- Server-side payment verification (never trust frontend)
- Security headers (Nginx)
- HTTPS enforcement

## License

MIT License

## Support

For issues and feature requests, please open a GitHub issue or contact: support@lumina-commerce.com

# Lumino
# Lumino
