# Production Deployment Guide - Biker Trip Assistant

This guide covers deploying the Biker Trip Assistant to production environments.

## Table of Contents
1. [Pre-deployment Checklist](#pre-deployment-checklist)
2. [Environment Configuration](#environment-configuration)
3. [SSL/TLS Setup](#ssltls-setup)
4. [Docker Deployment](#docker-deployment)
5. [Kubernetes Deployment](#kubernetes-deployment)
6. [AWS Deployment](#aws-deployment)
7. [Monitoring & Logging](#monitoring--logging)
8. [Backup & Recovery](#backup--recovery)

## Pre-deployment Checklist

- [ ] OpenWeatherMap API key obtained and validated
- [ ] SSL/TLS certificates acquired (Let's Encrypt or commercial)
- [ ] Domain name configured and DNS updated
- [ ] Redis backup strategy defined
- [ ] Monitoring and alerting configured
- [ ] Log aggregation service setup (ELK, Splunk, CloudWatch)
- [ ] Disaster recovery plan documented
- [ ] Performance testing completed
- [ ] Security audit conducted
- [ ] Database backup strategy confirmed

## Environment Configuration

### Production .env

```env
# Application
DEBUG=False
LOG_LEVEL=WARNING

# OpenWeatherMap API
OPENWEATHER_API_KEY=your_production_api_key

# Redis Configuration
REDIS_HOST=redis-cluster.internal
REDIS_PORT=6379
REDIS_DB=0
REDIS_PASSWORD=strong_password_here

# Cache TTLs (adjust based on load)
WEATHER_CACHE_TTL=1800
GEAR_CACHE_TTL=1800
BCI_CACHE_TTL=600

# Application Settings
APP_NAME="Biker Trip Assistant"
APP_VERSION="1.0.0"
```

### Create .env.prod

```bash
cp .env.example .env.prod
# Edit with production values
```

## SSL/TLS Setup

### Option 1: Let's Encrypt with Certbot

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Get certificate
sudo certbot certonly --standalone -d your-domain.com -d www.your-domain.com

# Auto-renew
sudo certbot renew --dry-run
sudo systemctl enable certbot.timer
```

### Option 2: Self-signed (for testing only)

```bash
mkdir -p ssl

# Generate certificate valid for 1 year
openssl req -x509 -newkey rsa:4096 -nodes \
  -out ssl/cert.pem -keyout ssl/key.pem -days 365 \
  -subj "/C=IN/ST=State/L=City/O=Org/CN=your-domain.com"
```

### Setup in Nginx

Update `nginx.conf`:

```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com www.your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    
    # Modern configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    ssl_session_tickets off;
}
```

## Docker Deployment

### Build Production Image

```bash
docker build -t biker-trip-assistant:1.0.0 .
```

### Push to Registry

```bash
# Docker Hub
docker tag biker-trip-assistant:1.0.0 yourregistry/biker-trip-assistant:1.0.0
docker push yourregistry/biker-trip-assistant:1.0.0

# AWS ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com
docker tag biker-trip-assistant:1.0.0 ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/biker-trip-assistant:1.0.0
docker push ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/biker-trip-assistant:1.0.0
```

### Docker Compose Production

```bash
docker-compose -f docker-compose.yml up -d

# Verify
docker-compose ps
docker-compose logs -f app
```

### Update Running Services

```bash
# Pull latest image
docker-compose pull

# Recreate containers (with zero downtime)
docker-compose up -d --no-deps --build app
```

## Kubernetes Deployment

### Create Namespace

```bash
kubectl create namespace biker-trip
```

### Deployment YAML

Create `k8s-deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: biker-trip-api
  namespace: biker-trip
spec:
  replicas: 3
  selector:
    matchLabels:
      app: biker-trip-api
  template:
    metadata:
      labels:
        app: biker-trip-api
    spec:
      containers:
      - name: api
        image: yourregistry/biker-trip-assistant:1.0.0
        imagePullPolicy: Always
        ports:
        - containerPort: 8000
          name: http
          protocol: TCP
        env:
        - name: OPENWEATHER_API_KEY
          valueFrom:
            secretKeyRef:
              name: biker-trip-secrets
              key: api-key
        - name: REDIS_HOST
          value: "redis-service"
        - name: DEBUG
          value: "False"
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /api/v1/health/live
            port: 8000
          initialDelaySeconds: 10
          periodSeconds: 30
          timeoutSeconds: 5
          failureThreshold: 3
        readinessProbe:
          httpGet:
            path: /api/v1/health/ready
            port: 8000
          initialDelaySeconds: 5
          periodSeconds: 10
          timeoutSeconds: 5
          failureThreshold: 2
---
apiVersion: v1
kind: Service
metadata:
  name: biker-trip-api
  namespace: biker-trip
spec:
  selector:
    app: biker-trip-api
  ports:
  - protocol: TCP
    port: 80
    targetPort: 8000
    name: http
  type: LoadBalancer
---
apiVersion: v1
kind: Secret
metadata:
  name: biker-trip-secrets
  namespace: biker-trip
type: Opaque
stringData:
  api-key: your_openweathermap_api_key_here
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: redis
  namespace: biker-trip
spec:
  serviceName: redis
  replicas: 1
  selector:
    matchLabels:
      app: redis
  template:
    metadata:
      labels:
        app: redis
    spec:
      containers:
      - name: redis
        image: redis:7-alpine
        ports:
        - containerPort: 6379
        volumeMounts:
        - name: redis-data
          mountPath: /data
  volumeClaimTemplates:
  - metadata:
      name: redis-data
    spec:
      accessModes: [ "ReadWriteOnce" ]
      resources:
        requests:
          storage: 10Gi
---
apiVersion: v1
kind: Service
metadata:
  name: redis-service
  namespace: biker-trip
spec:
  clusterIP: None
  selector:
    app: redis
  ports:
  - port: 6379
    targetPort: 6379
```

### Deploy to Kubernetes

```bash
# Create secrets
kubectl create secret generic biker-trip-secrets \
  --from-literal=api-key=your_api_key_here \
  -n biker-trip

# Deploy
kubectl apply -f k8s-deployment.yaml

# Verify
kubectl get pods -n biker-trip
kubectl logs -f deployment/biker-trip-api -n biker-trip

# Port forward for testing
kubectl port-forward svc/biker-trip-api 8080:80 -n biker-trip
```

## AWS Deployment

### Using ECS (Elastic Container Service)

1. **Create ECR Repository**
   ```bash
   aws ecr create-repository --repository-name biker-trip-assistant
   ```

2. **Push Image to ECR**
   ```bash
   aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com
   docker tag biker-trip-assistant:1.0.0 ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/biker-trip-assistant:1.0.0
   docker push ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/biker-trip-assistant:1.0.0
   ```

3. **Create ECS Cluster**
   ```bash
   aws ecs create-cluster --cluster-name biker-trip-cluster
   ```

4. **Create Task Definition**
   ```bash
   aws ecs register-task-definition --cli-input-json file://task-definition.json
   ```

### Using Elastic Beanstalk

```bash
# Install EB CLI
pip install awsebcli

# Initialize
eb init -p docker biker-trip-assistant

# Create environment
eb create production-env

# Deploy
eb deploy
```

### Using Lambda (Serverless)

For serverless deployment, use AWS Lambda with API Gateway:

1. Containerize the app (already done)
2. Create Lambda container image
3. Set up API Gateway
4. Configure RDS or ElastiCache for Redis

## Monitoring & Logging

### Prometheus Metrics

Install Prometheus exporter:

```bash
# Add to requirements.txt
prometheus_client==0.17.1
fastapi-prometheus-middleware==0.1.8
```

### ELK Stack (Elasticsearch, Logstash, Kibana)

```bash
# Docker Compose ELK
version: '3.9'
services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.0.0
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
  
  logstash:
    image: docker.elastic.co/logstash/logstash:8.0.0
    volumes:
      - ./logstash.conf:/usr/share/logstash/pipeline/logstash.conf
  
  kibana:
    image: docker.elastic.co/kibana/kibana:8.0.0
    ports:
      - "5601:5601"
```

### CloudWatch (AWS)

```python
import logging
import watchtower

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)
logger.addHandler(watchtower.CloudWatchLogHandler(log_group='biker-trip-assistant'))
```

### Uptime Monitoring

```bash
# Using healthchecks.io
curl -m 10 https://hc-ping.com/your-uuid
```

## Backup & Recovery

### Redis Backup

```bash
# Enable persistence in Redis
save 900 1
save 300 10
save 60 10000

# Backup
docker-compose exec redis redis-cli BGSAVE

# Restore
docker-compose exec redis redis-cli < dump.rdb
```

### Automated Backups

```bash
#!/bin/bash
# backup.sh

BACKUP_DIR="/backups/biker-trip"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

# Backup Redis
docker-compose exec -T redis redis-cli BGSAVE
docker cp biker-trip-redis:/data/dump.rdb $BACKUP_DIR/redis_$DATE.rdb

# Upload to S3
aws s3 cp $BACKUP_DIR/redis_$DATE.rdb s3://backup-bucket/biker-trip/redis/

# Clean old backups (keep 30 days)
find $BACKUP_DIR -name "redis_*" -mtime +30 -delete
```

Schedule with cron:
```bash
crontab -e
# Daily backup at 2 AM
0 2 * * * /opt/backup.sh
```

## Performance Tuning

### Redis Optimization

```conf
# redis.conf
maxmemory 512mb
maxmemory-policy allkeys-lru
tcp-backlog 511
timeout 300
tcp-keepalive 300
```

### Uvicorn Workers

```bash
# Optimal workers = (CPU cores × 2) + 1
uvicorn app.main:app --workers 9 --worker-class uvicorn.workers.UvicornWorker
```

### Nginx Optimization

```nginx
worker_processes auto;
worker_connections 2048;
keepalive_timeout 65;
client_max_body_size 50M;
```

## Security Hardening

1. **Enable HTTPS Only**
   ```nginx
   if ($scheme != "https") {
       return 301 https://$server_name$request_uri;
   }
   ```

2. **Rate Limiting**
   ```nginx
   limit_req_zone $binary_remote_addr zone=api:10m rate=100r/s;
   limit_conn_zone $binary_remote_addr zone=conn:10m;
   ```

3. **API Key Authentication** (if required)
   ```python
   from fastapi.security import APIKeyHeader
   
   api_key_header = APIKeyHeader(name="X-API-Key")
   
   async def verify_api_key(api_key: str = Depends(api_key_header)):
       if api_key != os.getenv("API_KEY"):
           raise HTTPException(status_code=403, detail="Invalid API key")
   ```

4. **CORS Configuration**
   ```python
   from fastapi.middleware.cors import CORSMiddleware
   
   app.add_middleware(
       CORSMiddleware,
       allow_origins=["https://yourdomain.com"],
       allow_credentials=True,
       allow_methods=["GET", "POST"],
       allow_headers=["*"],
   )
   ```

## Troubleshooting Production Issues

### High Memory Usage
```bash
# Check Redis memory
docker-compose exec redis redis-cli INFO memory

# Implement eviction policy
CONFIG SET maxmemory-policy allkeys-lru
```

### API Latency
```bash
# Check logs
docker-compose logs app | grep "slow"

# Profile with py-spy
python -m pip install py-spy
py-spy record -o profile.svg -- uvicorn app.main:app
```

### Redis Connection Issues
```bash
# Test connection
docker-compose exec app python -c "import aioredis; await aioredis.from_url('redis://redis:6379')"
```

## Rollback Procedure

```bash
# Keep previous versions
docker tag biker-trip-assistant:1.0.0 biker-trip-assistant:1.0.0-backup
docker tag biker-trip-assistant:1.0.1 biker-trip-assistant:latest

# Rollback to previous version
docker-compose down
git checkout v1.0.0
docker-compose up -d

# Or with Kubernetes
kubectl set image deployment/biker-trip-api \
  biker-trip-api=yourregistry/biker-trip-assistant:1.0.0 \
  -n biker-trip
```

## Support & Runbooks

Document runbooks for:
- [ ] Incident Response
- [ ] Database Migration
- [ ] API Quota Increase
- [ ] Certificate Renewal
- [ ] Redis Cluster Failover
- [ ] Scaling Decisions

Create `/docs/runbooks/` directory with documented procedures.
