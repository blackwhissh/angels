package com.ibsu.common.dto;

import jakarta.validation.constraints.*;

import java.util.Optional;

public record EditUserRequest(
        Optional<@Size(max = 50, message = "First name must not exceed 50 characters")
                @Pattern(regexp = "^[a-zA-Z\\s]*$", message = "First name can only contain letters and spaces")
                String> firstName,
        
        Optional<@Size(max = 50, message = "Last name must not exceed 50 characters")
                @Pattern(regexp = "^[a-zA-Z\\s]*$", message = "Last name can only contain letters and spaces")
                String> lastName,
        
        Optional<@Pattern(regexp = "^\\+?[0-9]*$", message = "Phone number can only contain '+' symbol and numbers")
                @Size(max = 20, message = "Phone number must not exceed 20 characters")
                String> phone,
        
        Optional<Boolean> emailVerified,
        
        Optional<@Size(max = 100, message = "Password must not exceed 100 characters")
                String> password,
        
        Optional<@Size(min = 8, max = 100, message = "New password must be between 8 and 100 characters")
                @Pattern(regexp = "^(?=.*[a-zA-Z])(?=.*\\d).*$", message = "New password must contain at least one letter and one number")
                String> newPassword,
        
        Optional<@Size(max = 100, message = "Password confirmation must not exceed 100 characters")
                String> repeatPassword
) {
}
