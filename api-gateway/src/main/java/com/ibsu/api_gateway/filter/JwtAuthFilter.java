package com.ibsu.api_gateway.filter;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.factory.GatewayFilterFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import javax.crypto.SecretKey;

@Component
public class JwtAuthFilter implements GatewayFilterFactory<JwtAuthFilter.Config> {

    private static final Logger logger = LoggerFactory.getLogger(JwtAuthFilter.class);
    private static final String BEARER_PREFIX = "Bearer ";

    @Value("${jwt.secret}")
    private String jwtSecret;

    @Override
    public GatewayFilter apply(Config config) {

        return (exchange, chain) -> {
            ServerHttpRequest request = exchange.getRequest();
            String path = request.getURI().getPath();
            String authHeader = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);

            logger.debug("Gateway processing request for path: {}", path);
            
            // Skip JWT validation for public endpoints
            if (isPublicEndpoint(path)) {
                logger.debug("Skipping JWT validation for public endpoint: {}", path);
                return chain.filter(exchange);
            }

            // Validate JWT token
            if (authHeader == null || !authHeader.startsWith(BEARER_PREFIX)) {
                logger.warn("Missing or invalid authorization header for path: {}", path);
                return unauthorized(exchange);
            }

            try {
                String token = authHeader.substring(BEARER_PREFIX.length());
                Claims claims = validateToken(token);

                boolean isEmailVerified = claims.get("emailVerified", Boolean.class);
                // Add user information to headers for downstream services
                ServerHttpRequest mutatedRequest = request.mutate()
                        .header("Authorization", authHeader)
                        .header("X-Username", claims.getSubject())
                        .header("X-User-Id", claims.get("userId").toString())
                        .header("X-Role", claims.get("role").toString())
                        .header("X-Email-Verified", String.valueOf(isEmailVerified))
                        .build();
                
                logger.debug("Successfully authenticated user: {} for path: {}", claims.getSubject(), path);
                return chain.filter(exchange.mutate().request(mutatedRequest).build());

            } catch (JwtException e) {
                logger.error("JWT validation failed for path {}: {}", path, e.getMessage());
                return unauthorized(exchange);
            }
        };
    }

    private Claims validateToken(String token) throws JwtException {
        SecretKey key = Keys.hmacShaKeyFor(jwtSecret.getBytes());
        return Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    private boolean isPublicEndpoint(String path) {
        return path.startsWith("/api/auth/login") ||
               path.startsWith("/api/auth/register") ||
               path.startsWith("/api/auth/forgot-password") ||
               path.startsWith("/api/auth/reset-password") ||
               path.startsWith("/api/auth/validate-reset-token") ||
               path.startsWith("/api/auth/verify-email") ||
               path.startsWith("/api/auth/refreshtoken") ||
               path.startsWith("/api/auctions/get-all") ||
               path.startsWith("/api/item/get-all") ||
               path.startsWith("/api/item/get/") ||
               path.startsWith("/api/item/details/") ||
               path.startsWith("/api/item/artists") ||
               path.startsWith("/api/item/mediums") ||
               path.startsWith("/api/artist/get") ||
               path.startsWith("/api/artist/exists") ||
               path.startsWith("/ws-items") ||
               path.startsWith("/topic") ||
               path.startsWith("/actuator/health") ||
               path.startsWith("/actuator/prometheus") ||
               path.startsWith("/swagger-ui") ||
               path.startsWith("/v3/api-docs");
    }

    private Mono<Void> unauthorized(ServerWebExchange exchange) {
        exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
        return exchange.getResponse().setComplete();
    }

    public static class Config {
    }
}

