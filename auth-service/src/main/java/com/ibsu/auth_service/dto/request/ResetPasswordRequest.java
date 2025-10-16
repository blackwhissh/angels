package com.ibsu.auth_service.dto.request;

import jakarta.validation.constraints.*;

public record ResetPasswordRequest(
        @NotBlank(message = "Token is required")
        String token,
        
        @NotBlank(message = "New password is required")
        @Size(min = 8, max = 100, message = "Password must be between 8 and 100 characters")
        @Pattern(regexp = "^(?=.*[a-zA-Z])(?=.*\\d).+$", message = "Password must contain at least one letter and one number")
        String newPassword,
        
        @NotBlank(message = "Password confirmation is required")
        String confirmPassword
) {
}

