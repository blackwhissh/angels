package com.ibsu.auth_service.security;

import com.ibsu.auth_service.security.jwt.JwtAuthenticationFilter;
import com.ibsu.common.security.SecurityHeaderFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableMethodSecurity
public class WebSecurityConfig {
    private final SecurityHeaderFilter securityHeaderFilter;
    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public WebSecurityConfig(SecurityHeaderFilter securityHeaderFilter, JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.securityHeaderFilter = securityHeaderFilter;
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/auth/admin/**").authenticated()
                        .requestMatchers("/error", "/api/auth/login", "/api/auth/register",
                                "/api/auth/forgot-password", "/api/auth/reset-password", 
                                "/api/auth/validate-reset-token", "/api/auth/verify-email",
                                "/favicon.ico", "/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**").permitAll()
                        .requestMatchers("/actuator/health", "/actuator/prometheus", "/api/auth/refreshtoken").permitAll()
                        .requestMatchers("/api/auth/user", "/api/auth/edit",
                                "/api/auth/send-verification-email",
                                "/api/auth/logout").authenticated()
                        .anyRequest().authenticated()
                )
                .addFilterBefore(securityHeaderFilter, org.springframework.security.web.access.intercept.AuthorizationFilter.class)
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        return http.build();
    }


    @Bean
    AuthenticationManager authenticationManager(AuthenticationConfiguration authConfig) throws Exception {
        return authConfig.getAuthenticationManager();
    }


}
