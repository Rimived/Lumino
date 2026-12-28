# Performance Optimization Guide - Lumina Commerce

This document covers performance optimization strategies, benchmarks, and monitoring for the Lumina Commerce platform.

## Performance Targets

| Metric | Target | Measurement Tool |
|--------|--------|------------------|
| First Contentful Paint (FCP) | < 1.5s | Lighthouse / Web Vitals |
| Largest Contentful Paint (LCP) | < 2.5s | Lighthouse / Web Vitals |
| Cumulative Layout Shift (CLS) | < 0.1 | Lighthouse / Web Vitals |
| First Input Delay (FID) | < 100ms | Lighthouse / Web Vitals |
| Time to Interactive (TTI) | < 3.5s | Lighthouse |
| API Response Time (P95) | < 200ms | Spring Boot Actuator |
| Database Query Time (P95) | < 50ms | Hibernate Statistics |
| Mobile App Launch | < 2s | Flutter DevTools |

## Backend Performance (Java 21 + Spring Boot)

### Database Optimization

1. **Connection Pooling** (HikariCP)
   ```yaml
   spring:
     datasource:
       hikari:
         maximum-pool-size: 20
         minimum-idle: 5
         connection-timeout: 30000
         idle-timeout: 600000
         max-lifetime: 1800000
   ```

2. **Query Optimization**
   - Use `@Index` on frequently filtered columns
   - Enable batch inserts/updates
   - Use pagination for large result sets
   - Avoid N+1 queries with `@EntityGraph` or `JOIN FETCH`

3. **Hibernate Configuration**
   ```yaml
   spring:
     jpa:
       hibernate:
         ddl-auto: validate
       properties:
         hibernate:
           jdbc.batch_size: 50
           order_inserts: true
           order_updates: true
   ```

### Caching Strategy

1. **Redis Caching**
   - Cache product catalog (frequently read, infrequently written)
   - Cache category and brand lists
   - Cache user sessions
   - Cache API responses for guest users

   ```java
   @Cacheable(value = "products", key = "#categoryId")
   public Page<Product> getProductsByCategory(Long categoryId, Pageable pageable) { ... }
   ```

2. **Caffeine Cache** (for in-memory)
   - Cache hot product data
   - Cache configuration settings

### API Performance

1. **Pagination**
   - Default page size: 20 items
   - Max page size: 100 items
   - Use cursor-based pagination for infinite scroll

2. **Response Compression**
   - Enable Gzip compression in Spring Boot
   - Configure Nginx for compression

3. **Async Processing**
   - Use `@Async` for non-blocking operations
   - Use `CompletableFuture` for parallel API calls

## Web Frontend Performance (Next.js 15)

### Core Web Vitals Optimization

1. **Image Optimization**
   - Use Next.js `Image` component with automatic optimization
   - Serve images in WebP/AVIF formats
   - Implement lazy loading for below-fold images
   - Use blur placeholders for product images

   ```tsx
   <Image
     src={product.images[0].url}
     alt={product.name}
     fill
     sizes="(max-width: 768px) 100vw, 50vw"
     priority={isHeroImage}
     placeholder="blur"
     blurDataURL="data:image/jpeg;base64,..."
   />
   ```

2. **Font Optimization**
   - Use `next/font/google` for automatic font optimization
   - Preload critical fonts
   - Use `font-display: swap`

3. **Code Splitting**
   - Next.js automatic code splitting by route
   - Dynamic imports for heavy components
   - Lazy load non-critical components

4. **Bundle Optimization**
   ```js
   // next.config.js
   experimental: {
     optimizePackageImports: ['lucide-react', '@radix-ui/react-icons'],
   },
   ```

5. **Server-Side Rendering (SSR)**
   - Use SSR for SEO-critical pages (homepage, product listing)
   - Use Static Generation (SSG) for product detail pages
   - Use Incremental Static Regeneration (ISR) for frequently updated content

### Bundle Size Targets

| Bundle | Target Size |
|--------|-------------|
| Main JS | < 200KB gzipped |
| CSS | < 50KB gzipped |
| Total | < 500KB gzipped |

## Mobile Performance (Flutter)

### App Launch Optimization

1. **Splash Screen**
   - Show native splash screen immediately
   - Minimize initialization code in `main()`
   - Defer non-critical initialization

2. **Lazy Loading**
   - Lazy load feature modules
   - Load images on demand
   - Cache images locally

### Rendering Performance

1. **List Rendering**
   - Use `ListView.builder` for long lists
   - Implement pagination for product grids
   - Use `const` constructors for widgets

2. **Image Caching**
   - Use `cached_network_image` package
   - Set appropriate cache size limits
   - Preload hero images

3. **State Management**
   - Use Riverpod providers efficiently
   - Avoid unnecessary rebuilds
   - Use `.select()` for targeted state access

### Flutter Performance Targets

| Metric | Target |
|--------|--------|
| Frame rate | 60 FPS |
| Build time | < 16ms per frame |
| Memory usage | < 150MB |
| App size | < 50MB APK |

## Database Performance

### Indexing Strategy

```sql
-- Product indexes
CREATE INDEX idx_product_category ON products(category_id);
CREATE INDEX idx_product_brand ON products(brand_id);
CREATE INDEX idx_product_sku ON products(sku);
CREATE INDEX idx_product_slug ON products(slug);
CREATE INDEX idx_product_featured ON products(is_featured);
CREATE INDEX idx_product_active ON products(is_active);

-- Order indexes
CREATE INDEX idx_order_user ON orders(user_id);
CREATE INDEX idx_order_number ON orders(order_number);
CREATE INDEX idx_order_status ON orders(status);
CREATE INDEX idx_order_created ON orders(created_at);

-- Cart indexes
CREATE INDEX idx_cart_user ON carts(user_id);
CREATE INDEX idx_cart_session ON carts(session_id);
```

### Query Optimization

1. **Use EXPLAIN ANALYZE** for slow queries
2. **Avoid SELECT *** - select only needed columns
3. **Use JOINs instead of subqueries** where appropriate
4. **Implement connection pooling** with HikariCP

## Monitoring & Observability

### Spring Boot Actuator

Enable monitoring endpoints:

```yaml
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
  endpoint:
    health:
      show-details: always
```

### Key Metrics to Monitor

| Metric | Alert Threshold |
|--------|-----------------|
| API response time (P95) | > 500ms |
| Error rate | > 1% |
| CPU usage | > 80% |
| Memory usage | > 85% |
| Database connections | > 80% of pool |
| Cache hit ratio | < 80% |

### Logging Configuration

```yaml
logging:
  level:
    com.lumina: INFO
    org.springframework: WARN
    org.hibernate.SQL: WARN
  pattern:
    console: "%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n"
```

## Performance Testing

### Load Testing

Use tools like Apache JMeter, k6, or Artillery:

```bash
# Example k6 test
k6 run load-test.js
```

### Sample Load Test Scenarios

1. **Homepage Load** - 100 concurrent users browsing homepage
2. **Product Search** - 50 concurrent users searching products
3. **Checkout Flow** - 30 concurrent users completing checkout
4. **API Stress** - 200 requests/second to product API

### Performance Test Checklist

- [ ] Load test with expected production traffic
- [ ] Stress test at 2x expected traffic
- [ ] Spike test for flash sales
- [ ] Soak test for memory leaks (24+ hours)
- [ ] Database performance under load
- [ ] Cache hit ratio under load
- [ ] Third-party API response times (Razorpay, AWS S3)

## Optimization Checklist

### Pre-Deployment

- [ ] Enable Gzip compression
- [ ] Optimize images (WebP/AVIF)
- [ ] Minify CSS and JavaScript
- [ ] Enable browser caching
- [ ] Use CDN for static assets
- [ ] Enable database connection pooling
- [ ] Configure Redis caching
- [ ] Set up monitoring and alerting

### Post-Deployment

- [ ] Monitor Core Web Vitals
- [ ] Track API response times
- [ ] Monitor error rates
- [ ] Review slow query logs
- [ ] Optimize database indexes
- [ ] Scale resources as needed

## Tools & Resources

| Tool | Purpose |
|------|---------|
| Lighthouse | Web performance auditing |
| Web Vitals | Real-user performance monitoring |
| Spring Boot Actuator | Backend metrics and health |
| Flutter DevTools | Mobile app profiling |
| k6 / JMeter | Load testing |
| pg_stat_statements | PostgreSQL query analysis |
| Redis INFO | Redis performance monitoring |
| New Relic / Datadog | APM and observability |
