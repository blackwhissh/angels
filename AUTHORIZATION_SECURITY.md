# Authorization Security Implementation

## Overview
This document outlines the comprehensive authorization security measures implemented across all microservices to prevent unauthorized access and resource ownership violations.

## Security Measures Implemented

### 1. Consistent Role-Based Access Control (RBAC)

#### Role Hierarchy:
- **ROLE_USER**: Standard user permissions
- **ROLE_ADMIN**: Administrative permissions

#### Service-Specific Authorization:

| Service | User Endpoints | Admin Endpoints | Public Endpoints |
|---------|----------------|-----------------|------------------|
| **Auth Service** | Profile management | User management, Admin operations | Login, Register, Password reset |
| **Auction Service** | Bidding, Favorites | Auction management | View auctions |
| **Item Service** | View items | Item CRUD operations | View items |
| **Order Service** | Order history, Checkout | Order management | - |
| **Cart Service** | Cart operations | - | - |

### 2. Resource Ownership Validation

#### ResourceOwnershipValidator Utility:
```java
// Validates user can only access their own resources
resourceOwnershipValidator.validateUserOwnership(userId)

// Gets current authenticated user ID
resourceOwnershipValidator.getCurrentUserId()

// Checks if current user is admin
resourceOwnershipValidator.isCurrentUserAdmin()
```

#### Protected Resource Access:
- **User Data**: Users can only access their own profile, orders, cart, favorites
- **Admin Override**: Admins can access any user's data for management purposes
- **Audit Logging**: All unauthorized access attempts are logged

### 3. Authorization Patterns

#### Standard User Endpoints:
```java
@PreAuthorize("hasRole('ROLE_USER')")
public ResponseEntity<?> userEndpoint() {
    // User-specific logic
}
```

#### Admin-Only Endpoints:
```java
@PreAuthorize("hasRole('ROLE_ADMIN')")
public ResponseEntity<?> adminEndpoint() {
    // Admin-specific logic
}
```

#### Resource Ownership Validation:
```java
@PreAuthorize("hasRole('ROLE_USER')")
public ResponseEntity<?> getUserResource(@PathVariable Long userId) {
    if (!resourceOwnershipValidator.validateUserOwnership(userId)) {
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
    }
    // Process request
}
```

### 4. Security Headers Integration

#### API Gateway Headers:
- **X-User-Id**: Current authenticated user ID
- **X-Role**: User's role (ROLE_USER, ROLE_ADMIN)
- **X-Email-Verified**: Email verification status

#### Service-to-Service Communication:
- Headers are automatically forwarded by Feign clients
- Services extract user context from headers
- No direct JWT validation in individual services (handled by API Gateway)

### 5. Endpoint Security Matrix

| Endpoint Pattern | Authorization | Resource Validation |
|------------------|----------------|-------------------|
| `/api/auth/profile/*` | ROLE_USER | Own profile only |
| `/api/auth/admin/*` | ROLE_ADMIN | Any user |
| `/api/auctions/user/{userId}/*` | ROLE_USER | Own user ID only |
| `/api/auctions/admin/*` | ROLE_ADMIN | Any auction |
| `/api/orders/{orderId}` | ROLE_USER | Own orders only |
| `/api/orders/admin/*` | ROLE_ADMIN | Any order |
| `/api/cart/*` | ROLE_USER | Own cart only |
| `/api/items/admin/*` | ROLE_ADMIN | Any item |

### 6. Error Handling

#### Authorization Failures:
- **403 Forbidden**: Insufficient permissions
- **401 Unauthorized**: Not authenticated
- **400 Bad Request**: Invalid resource access attempt

#### Security Logging:
```java
logger.warn("User {} attempted to access resource for user {}", currentUserId, requestedUserId);
```

### 7. Best Practices Implemented

#### ✅ Principle of Least Privilege:
- Users only access their own resources
- Admins have elevated but controlled access
- Public endpoints have minimal permissions

#### ✅ Defense in Depth:
- API Gateway authentication
- Service-level authorization
- Resource ownership validation
- Audit logging

#### ✅ Fail-Safe Defaults:
- Default to deny access
- Explicit permission grants
- Comprehensive error handling

## Security Testing

### Test Cases:
1. **User Access**: Verify users can only access their own resources
2. **Admin Access**: Verify admins can access any resource
3. **Unauthorized Access**: Verify proper error responses for unauthorized attempts
4. **Role Escalation**: Verify users cannot escalate to admin privileges
5. **Resource Bypass**: Verify users cannot access other users' resources

### Monitoring:
- All authorization failures are logged
- Unusual access patterns are flagged
- Admin actions are audited

## Configuration

### Required Environment Variables:
```bash
# JWT Configuration
JWT_SECRET=your-secret-key-here
JWT_EXPIRATION=3600000
JWT_REFRESH_EXPIRATION=604800000

# Database Configuration
DB_URL=jdbc:postgresql://localhost:5432/angels
DB_USERNAME=your-username
DB_PASSWORD=your-password
```

### Security Headers:
All services automatically include security headers:
- `X-User-Id`: Current user ID
- `X-Role`: User role
- `X-Email-Verified`: Email verification status

## Compliance

This implementation ensures:
- **GDPR Compliance**: Users can only access their own data
- **Security Standards**: Follows OWASP guidelines
- **Audit Requirements**: All access attempts are logged
- **Role-Based Access**: Clear separation of user and admin permissions
