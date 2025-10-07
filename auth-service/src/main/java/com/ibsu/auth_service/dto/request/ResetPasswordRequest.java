package com.ibsu.auth_service.dto.request;

public record ResetPasswordRequest(String token, String newPassword, String confirmPassword) {
}

