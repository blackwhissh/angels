package com.ibsu.order_service.client;

import com.ibsu.order_service.config.FeignClientConfig;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(value = "auth-service", configuration = FeignClientConfig.class)
public interface AuthClient {
    
    @GetMapping("/api/auth/user/{userId}/email-verified")
    Boolean isEmailVerified(@PathVariable Long userId);
}