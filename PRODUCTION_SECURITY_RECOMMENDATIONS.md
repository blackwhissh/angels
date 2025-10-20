# Production Security Recommendations

## 1. Service-to-Service Authentication

### Option A: JWT with Service Tokens
```yaml
# application.yml
security:
  service-to-service:
    enabled: true
    jwt:
      secret: ${SERVICE_JWT_SECRET}
      issuer: auction-service
      audience: item-service
```

### Option B: API Keys
```yaml
security:
  internal-api:
    key: ${INTERNAL_API_KEY}
    header: X-Internal-API-Key
```

## 2. Secure Internal Endpoints

```java
@RestController
@RequestMapping("/api/auctions/internal")
@PreAuthorize("hasRole('ROLE_INTERNAL_SERVICE')")
public class InternalAuctionController {
    
    @GetMapping("/item/{itemId}/auction-status")
    @PreAuthorize("@securityService.isInternalCall()")
    public ResponseEntity<AuctionStatus> getAuctionStatus(@PathVariable Long itemId) {
        // Implementation
    }
}
```

## 3. Network Security

### VPC Configuration
- Place services in private subnets
- Use security groups to restrict traffic
- Enable VPC Flow Logs

### Load Balancer
- Use Application Load Balancer (ALB)
- Enable SSL/TLS termination
- Configure health checks

## 4. Monitoring & Observability

### Distributed Tracing
```yaml
management:
  tracing:
    sampling:
      probability: 1.0
  zipkin:
    tracing:
      endpoint: ${ZIPKIN_ENDPOINT}
```

### Metrics
```yaml
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
  metrics:
    export:
      prometheus:
        enabled: true
```

## 5. Database Security

### Connection Security
```yaml
spring:
  datasource:
    url: jdbc:postgresql://${DB_HOST}:${DB_PORT}/${DB_NAME}?sslmode=require
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      connection-timeout: 30000
```

### Encryption at Rest
- Enable database encryption
- Use encrypted EBS volumes
- Implement key rotation

## 6. Application Security

### Input Validation
```java
@Validated
public class InternalAuctionController {
    
    @GetMapping("/item/{itemId}/auction-status")
    public ResponseEntity<AuctionStatus> getAuctionStatus(
            @PathVariable @Positive Long itemId) {
        // Implementation
    }
}
```

### Rate Limiting
```java
@RateLimiter(name = "internal-api", fallbackMethod = "fallbackMethod")
@GetMapping("/item/{itemId}/auction-status")
public ResponseEntity<AuctionStatus> getAuctionStatus(@PathVariable Long itemId) {
    // Implementation
}
```

## 7. Deployment Security

### Container Security
```dockerfile
FROM openjdk:17-jre-slim
RUN addgroup --system spring && adduser --system spring --group spring
USER spring:spring
```

### Secrets Management
```yaml
# Use AWS Secrets Manager or HashiCorp Vault
secrets:
  database:
    url: ${SECRETS_DB_URL}
    username: ${SECRETS_DB_USERNAME}
    password: ${SECRETS_DB_PASSWORD}
```

## 8. Event-Driven Alternative (Recommended)

Instead of synchronous calls, use events:

```java
// Item Service
@EventListener
public void handleItemDeletionRequest(ItemDeletionRequestEvent event) {
    // Check auction status
    if (auctionStatus != CLOSED) {
        throw new BusinessException("Cannot delete item with active auction");
    }
    
    // Publish item deletion event
    eventPublisher.publishEvent(new ItemDeletionEvent(event.getItemId()));
}

// Auction Service
@EventListener
public void handleItemDeletion(ItemDeletionEvent event) {
    // Delete auction asynchronously
    auctionService.deleteAuctionByItemId(event.getItemId());
}
```

## 9. Production Checklist

- [ ] Service-to-service authentication implemented
- [ ] Network security configured
- [ ] Database encryption enabled
- [ ] Monitoring and alerting set up
- [ ] Secrets management implemented
- [ ] Backup and disaster recovery planned
- [ ] Performance testing completed
- [ ] Security scanning passed
- [ ] Documentation updated
- [ ] Team training completed
