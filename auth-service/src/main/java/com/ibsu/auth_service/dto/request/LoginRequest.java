package com.ibsu.auth_service.dto.request;

import jakarta.validation.constraints.*;

public record LoginRequest(
        @NotBlank(message = "Username is required")
        @Size(min = 1, max = 100, message = "Username must be between 1 and 100 characters")
        String username,
        
        @NotBlank(message = "Password is required")
        @Size(min = 1, max = 100, message = "Password must be between 1 and 100 characters")
        String password
) {
}
