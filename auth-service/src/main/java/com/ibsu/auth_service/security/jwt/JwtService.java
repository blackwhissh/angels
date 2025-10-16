package com.ibsu.auth_service.security.jwt;

import com.ibsu.common.enums.RoleEnum;
import io.jsonwebtoken.*;

import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;

@Service
public class JwtService {

    private static final Logger logger = LoggerFactory.getLogger(JwtService.class);

    @Value("${jwt.secret}")
    private String SECRET_KEY;
    
    @Value("${jwt.expiration:3600000}") // Default 1 hour in milliseconds
    private long EXPIRATION_MS;
    
    @Value("${jwt.refresh-expiration:604800000}") // Default 7 days for refresh tokens
    private long REFRESH_EXPIRATION_MS;

    private SecretKey getSigningKey() {
        // Ensure the secret key is at least 256 bits (32 bytes) for HS256
        if (SECRET_KEY.length() < 32) {
            logger.warn("JWT secret key is too short. Minimum 32 characters required for security.");
        }
        return Keys.hmacShaKeyFor(SECRET_KEY.getBytes());
    }

    public String generateToken(String username, Long userId, RoleEnum role, Boolean emailVerified) {
        Date now = new Date();
        Date expiration = new Date(now.getTime() + EXPIRATION_MS);
        
        return Jwts.builder()
                .setSubject(username)
                .claim("userId", userId)
                .claim("role", "ROLE_" + role)
                .claim("emailVerified", emailVerified)
                .setIssuedAt(now)
                .setExpiration(expiration)
                .setIssuer("auth-service") // Add issuer for better security
                .signWith(getSigningKey())
                .compact();
    }
    
    public String generateRefreshToken(String username) {
        Date now = new Date();
        Date expiration = new Date(now.getTime() + REFRESH_EXPIRATION_MS);
        
        return Jwts.builder()
                .setSubject(username)
                .claim("type", "refresh")
                .setIssuedAt(now)
                .setExpiration(expiration)
                .setIssuer("auth-service")
                .signWith(getSigningKey())
                .compact();
    }

    public String extractUsername(String token) {
        try {
            return Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token)
                    .getBody()
                    .getSubject();
        } catch (JwtException | IllegalArgumentException e) {
            logger.error("Error extracting username from token: {}", e.getMessage());
            return null;
        }
    }
    
    public Long extractUserId(String token) {
        try {
            Object userId = Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token)
                    .getBody()
                    .get("userId");
            return userId != null ? Long.valueOf(userId.toString()) : null;
        } catch (JwtException | IllegalArgumentException e) {
            logger.error("Error extracting user ID from token: {}", e.getMessage());
            return null;
        }
    }
    
    public String extractRole(String token) {
        try {
            Object role = Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token)
                    .getBody()
                    .get("role");
            return role != null ? role.toString() : null;
        } catch (JwtException | IllegalArgumentException e) {
            logger.error("Error extracting role from token: {}", e.getMessage());
            return null;
        }
    }

    public Boolean extractEmailVerified(String token) {
        try {
            Object emailVerified = Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token)
                    .getBody()
                    .get("emailVerified");
            return emailVerified != null ? (Boolean) emailVerified : false;
        } catch (JwtException | IllegalArgumentException e) {
            logger.error("Error extracting email verification status from token: {}", e.getMessage());
            return false;
        }
    }

    public boolean isTokenValid(String token, String username) {
        try {
            String extractedUsername = extractUsername(token);
            return extractedUsername != null && extractedUsername.equals(username) && !isTokenExpired(token);
        } catch (Exception e) {
            logger.error("Error validating token: {}", e.getMessage());
            return false;
        }
    }
    
    public boolean isTokenValid(String token) {
        try {
            Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            logger.error("Invalid token: {}", e.getMessage());
            return false;
        }
    }

    private boolean isTokenExpired(String token) {
        try {
            Date expiration = Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token)
                    .getBody()
                    .getExpiration();
            return expiration.before(new Date());
        } catch (JwtException | IllegalArgumentException e) {
            logger.error("Error checking token expiration: {}", e.getMessage());
            return true; // Consider invalid tokens as expired
        }
    }
    
    public boolean isRefreshToken(String token) {
        try {
            Object type = Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token)
                    .getBody()
                    .get("type");
            return "refresh".equals(type);
        } catch (JwtException | IllegalArgumentException e) {
            logger.error("Error checking token type: {}", e.getMessage());
            return false;
        }
    }
}
