# Deployment Guide - Lumina Commerce

This guide covers deploying the Lumina Commerce E-commerce Platform to production.

## Architecture Overview

```
┌─────────────┐      HTTPS      ┌──────────────────┐
│   Web       │◄────────────────►│   Nginx          │
│  (Next.js)  │   (Port 443)    │  (Reverse Proxy) │
└─────────────┘                  └────────┬─────────┘
                                         │
┌─────────────┐      HTTP       ┌────────▼─────────┐
│   Admin     │◄────────────────►│  Spring Boot     │
│  (Next.js)  │   (Port 8080)   │  (Java 21)       │
└─────────────┘                  └────────┬─────────┘
                                         │
                           ┌─────────────▼─────────┐
                           │  PostgreSQL + Redis   │
                           │  AWS S3 Object Storage│
                           └───────────────────────┘
```

## Prerequisites

- Docker and Docker Compose
- Domain name with DNS configured
- SSL certificates (Let's Encrypt or custom)
- AWS account (for S3 storage)
- Razorpay account (for payments)
- Firebase project (for push notifications)

## Environment Configuration

### 1. Copy Environment Files

```bash
# Backend
cp ecommerce-platform/backend/.env.example ecommerce-platform/backend/.env

# Web Storefront
cp ecommerce-platform/web/.env.example ecommerce-platform/web/.env

# Admin Dashboard
cp ecommerce-platform/admin/.env.example ecommerce-platform/admin/.env
```

### 2. Configure Backend (.env)

```bash
# Database
DATABASE_URL=jdbc:postgresql://postgres:5432/lumina_commerce
DB_USERNAME=lumina
DB_PASSWORD=your-secure-password

# Redis
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=your-redis-password

# JWT (Generate with: openssl rand -base64 32)
JWT_SECRET=your-jwt-secret-min-32-chars
JWT_ACCESS_EXPIRATION=900000
JWT_REFRESH_EXPIRATION=604800000

# AWS S3
AWS_S3_BUCKET=lumina-commerce-prod
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key

# Razorpay
RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_SECRET=your-razorpay-key-secret

# CORS
CORS_ALLOWED_ORIGINS=https://lumina-commerce.com,https://www.lumina-commerce.com
```

### 3. Configure Web (.env)

```bash
NEXT_PUBLIC_API_URL=https://api.lumina-commerce.com/api/v1
NEXT_PUBLIC_SITE_URL=https://lumina-commerce.com
NEXT_PUBLIC_S3_BUCKET=lumina-commerce-prod
NEXT_PUBLIC_AWS_REGION=us-east-1
NEXT_PUBLIC_RAZORPAY_KEY_ID=your-razorpay-key-id
```

### 4. Configure Admin (.env)

```bash
NEXT_PUBLIC_API_URL=https://api.lumina-commerce.com/api/v1
```

## Deployment Options

### Option A: Docker Compose (Single Server)

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/lumina-commerce.git
   cd lumina-commerce/ecommerce-platform
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your production values
   ```

3. **Set up SSL certificates**
   ```bash
   mkdir -p nginx/ssl
   # Place your certificates:
   # nginx/ssl/lumina-commerce.com.crt
   # nginx/ssl/lumina-commerce.com.key
   ```

4. **Start all services**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

5. **Verify deployment**
   ```bash
   docker-compose -f docker-compose.prod.yml ps
   docker-compose -f docker-compose.prod.yml logs -f
   ```

### Option B: Kubernetes

Create Kubernetes manifests for each service:

```yaml
# Example: backend-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: lumina-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: lumina-backend
  template:
    metadata:
      labels:
        app: lumina-backend
    spec:
      containers:
      - name: backend
        image: ghcr.io/your-org/lumina-commerce-backend:latest
        ports:
        - containerPort: 8080
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-secrets
              key: url
```

### Option C: Cloud Platforms

- **AWS**: ECS/EKS with RDS, ElastiCache, S3
- **Google Cloud**: GKE with Cloud SQL, MemoryStore, Cloud Storage
- **Azure**: AKS with Azure Database for PostgreSQL, Azure Cache for Redis

## Database Migration

Flyway handles database migrations automatically on startup:

```bash
# Check migration status
docker-compose -f docker-compose.prod.yml exec backend mvn flyway:info

# Repair failed migrations (if needed)
docker-compose -f docker-compose.prod.yml exec backend mvn flyway:repair
```

## Scaling

Scale individual services:

```bash
docker-compose -f docker-compose.prod.yml up -d --scale backend=3 --scale web=2
```

## Monitoring

- **Health Endpoints**: `/actuator/health` (backend), `/api/v1/auth/login` (web)
- **Metrics**: `/actuator/metrics` (backend)
- **Logs**: `docker-compose -f docker-compose.prod.yml logs -f [service]`

## Backup Strategy

### Database
```bash
docker-compose -f docker-compose.prod.yml exec postgres pg_dump -U lumina lumina_commerce > backup_$(date +%F).sql
```

### Redis
```bash
docker-compose -f docker-compose.prod.yml exec redis redis-cli SAVE
```

### Application Data
```bash
docker run --rm --volumes-from lumina-postgres-prod -v $(pwd):/backup ubuntu tar cvf /backup/postgres_backup.tar /var/lib/postgresql/data
```

## Security Checklist

- [ ] JWT secret is at least 32 characters
- [ ] CORS origins are restricted to production domains
- [ ] HTTPS is enforced (Nginx redirects HTTP to HTTPS)
- [ ] Database passwords are strong and unique
- [ ] AWS S3 bucket has public access blocked
- [ ] Razorpay webhook signatures are verified
- [ ] Security headers are configured (Nginx)
- [ ] Non-root user runs containers
- [ ] Rate limiting is configured (Nginx)

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Backend won't start | Check DATABASE_URL and PostgreSQL health |
| Web build fails | Verify NEXT_PUBLIC_API_URL is set |
| Images not loading | Check AWS S3 bucket permissions |
| Payments failing | Verify Razorpay credentials and webhook |
| Cannot login | Check JWT_SECRET and CORS configuration |

## Support

For deployment issues, contact: devops@lumina-commerce.com