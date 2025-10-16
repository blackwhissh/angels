package com.ibsu.auth_service.controller;

import com.ibsu.auth_service.dto.request.ForgotPasswordRequest;
import com.ibsu.auth_service.dto.request.LoginRequest;
import com.ibsu.auth_service.dto.request.RegisterRequest;
import com.ibsu.auth_service.dto.request.ResetPasswordRequest;
import com.ibsu.auth_service.dto.request.TokenRefreshRequest;
import com.ibsu.auth_service.dto.response.JwtResponse;
import com.ibsu.auth_service.dto.response.MessageResponse;
import com.ibsu.auth_service.dto.response.TokenRefreshResponse;
import com.ibsu.auth_service.model.RefreshToken;
import com.ibsu.auth_service.model.User;
import com.ibsu.auth_service.repository.UserRepository;
import com.ibsu.auth_service.security.jwt.JwtService;
import com.ibsu.auth_service.security.jwt.RefreshTokenService;
import com.ibsu.auth_service.service.AuthService;
import com.ibsu.auth_service.service.PasswordResetService;
import com.ibsu.auth_service.service.EmailVerificationService;
import com.ibsu.common.dto.EditUserRequest;
import com.ibsu.common.exceptions.RefreshTokenNotFoundException;
import com.ibsu.common.exceptions.UserNotFoundException;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final Logger LOGGER = LoggerFactory.getLogger(AuthController.class);
    
    private final AuthService authService;
    private final RefreshTokenService refreshTokenService;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final PasswordResetService passwordResetService;
    private final EmailVerificationService emailVerificationService;

    public AuthController(AuthService authService, RefreshTokenService refreshTokenService, JwtService jwtService, UserRepository userRepository, PasswordResetService passwordResetService, EmailVerificationService emailVerificationService) {
        this.authService = authService;
        this.refreshTokenService = refreshTokenService;
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.passwordResetService = passwordResetService;
        this.emailVerificationService = emailVerificationService;
    }

    @PostMapping("/register")
    public ResponseEntity<JwtResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request.username(), request.password(), request.email(), request.phone(), request.firstName(), request.lastName()));
    }


    @PostMapping("/edit")
    @PreAuthorize("hasRole('ROLE_USER')")
    public ResponseEntity<?> editCurrentUser(@Valid @RequestBody EditUserRequest request) {
        Long userId = Long.parseLong(SecurityContextHolder.getContext().getAuthentication().getPrincipal().toString());
        return ResponseEntity.ok(authService.editUser(request.firstName(), request.lastName(), request.phone(), Optional.empty(), request.password(), request.newPassword(), request.repeatPassword(), userId));
    }


    @GetMapping("/user")
    @PreAuthorize("hasRole('ROLE_USER')")
    public ResponseEntity<?> getCurrentUser() {
        Long userId = Long.parseLong(SecurityContextHolder.getContext().getAuthentication().getPrincipal().toString());
        return ResponseEntity.ok(authService.getUser(userId));
    }




    @PostMapping("/login")
    public ResponseEntity<JwtResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request.username(), request.password()));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        LOGGER.info("Forgot password request received for email: {}", request.email());
        try {
            passwordResetService.requestPasswordReset(request.email());
            LOGGER.info("Password reset service completed successfully for email: {}", request.email());
            return ResponseEntity.ok(new MessageResponse("Password reset email sent successfully"));
        } catch (Exception e) {
            LOGGER.error("Exception in forgot password for email: {} - {}: {}", 
                request.email(), e.getClass().getSimpleName(), e.getMessage(), e);
            return ResponseEntity.badRequest().body(new MessageResponse("Failed to send password reset email. Please try again."));
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        LOGGER.info("Reset password request received for token: {}", request.token());
        try {
            if (!request.newPassword().equals(request.confirmPassword())) {
                LOGGER.warn("Password confirmation failed for token: {}", request.token());
                return ResponseEntity.badRequest().body(new MessageResponse("Passwords do not match"));
            }
            
            passwordResetService.resetPassword(request.token(), request.newPassword());
            LOGGER.info("Password reset completed successfully for token: {}", request.token());
            return ResponseEntity.ok(new MessageResponse("Password reset successfully"));
        } catch (IllegalArgumentException e) {
            LOGGER.error("IllegalArgumentException in reset password for token: {} - {}", 
                request.token(), e.getMessage(), e);
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        } catch (Exception e) {
            LOGGER.error("Exception in reset password for token: {} - {}: {}", 
                request.token(), e.getClass().getSimpleName(), e.getMessage(), e);
            return ResponseEntity.badRequest().body(new MessageResponse("Failed to reset password. Please try again."));
        }
    }

    @GetMapping("/validate-reset-token")
    public ResponseEntity<?> validateResetToken(@RequestParam String token) {
        LOGGER.info("Token validation request received for token: {}", token);
        boolean isValid = passwordResetService.isTokenValid(token);
        if (isValid) {
            LOGGER.info("Token validation successful for token: {}", token);
            return ResponseEntity.ok(new MessageResponse("Token is valid"));
        } else {
            LOGGER.warn("Token validation failed for token: {}", token);
            return ResponseEntity.badRequest().body(new MessageResponse("Invalid or expired token"));
        }
    }

    @PostMapping("/send-verification-email")
    @PreAuthorize("hasRole('ROLE_USER')")
    public ResponseEntity<?> sendVerificationEmail() {
        Long id = Long.parseLong(SecurityContextHolder.getContext().getAuthentication().getPrincipal().toString());
        LOGGER.info("Email verification request received for user: {}", id);
        try {
            emailVerificationService.sendVerificationEmail(id);
            LOGGER.info("Email verification service completed successfully for user: {}", id);
            return ResponseEntity.ok(new MessageResponse("Verification email sent successfully"));
        } catch (Exception e) {
            LOGGER.error("Exception in send verification email for email: {} - {}: {}", 
                id, e.getClass().getSimpleName(), e.getMessage(), e);
            return ResponseEntity.badRequest().body(new MessageResponse("Failed to send verification email. Please try again."));
        }
    }

    @PostMapping("/verify-email")
    @PreAuthorize("hasRole('ROLE_USER')")
    public ResponseEntity<?> verifyEmail(@RequestParam String token) {
        LOGGER.info("Email verification request received for token: {}", token);
        try {
            emailVerificationService.verifyEmail(token);
            LOGGER.info("Email verification completed successfully for token: {}", token);
            return ResponseEntity.ok(new MessageResponse("Email verified successfully"));
        } catch (IllegalArgumentException e) {
            LOGGER.error("IllegalArgumentException in verify email for token: {} - {}", 
                token, e.getMessage(), e);
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        } catch (Exception e) {
            LOGGER.error("Exception in verify email for token: {} - {}: {}", 
                token, e.getClass().getSimpleName(), e.getMessage(), e);
            return ResponseEntity.badRequest().body(new MessageResponse("Failed to verify email. Please try again."));
        }
    }

    @PostMapping("/refreshtoken")
    @PreAuthorize("hasRole('ROLE_USER')")
    public ResponseEntity<?> refreshToken(@RequestBody TokenRefreshRequest request) {
        String requestRefreshToken = request.getRefreshToken();

        return refreshTokenService.findByToken(requestRefreshToken)
                .map(refreshTokenService::verifyExpiration)
                .map(RefreshToken::getUser)
                .map(user -> {
                    String token = jwtService.generateToken(user.getUsername(), user.getId(), user.getRole(), user.getEmailVerified());
                    return ResponseEntity.ok(new TokenRefreshResponse(token, requestRefreshToken));
                })
                .orElseThrow(RefreshTokenNotFoundException::new);
    }

    @PostMapping("/logout")
    @PreAuthorize("hasRole('ROLE_USER')")
    public ResponseEntity<?> logoutUser() {
        User user = userRepository.findByUsername(SecurityContextHolder.getContext().getAuthentication().getPrincipal().toString())
                .orElseThrow(UserNotFoundException::new);
        Long userId = user.getId();
        refreshTokenService.deleteByUserId(userId);
        SecurityContextHolder.clearContext();
        return ResponseEntity.ok(new MessageResponse("Log out successful!"));
    }

    @PostMapping("/admin/deactivate")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> deactivateUser(@RequestParam Long userId) {
        authService.deactivateUser(userId);
        return ResponseEntity.ok(new MessageResponse("User deactivated successfully!"));
    }

    @PostMapping("/admin/activate")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> activateUser(@RequestParam Long userId) {
        authService.activateUser(userId);
        return ResponseEntity.ok(new MessageResponse("User activated successfully!"));
    }

    @GetMapping("/admin/users")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> getAllUsers(@PageableDefault(page = 0, size = 9, sort = "registrationDate", direction = Sort.Direction.DESC)
                                         Pageable pageable) {
        return ResponseEntity.ok(userRepository.findAll(pageable));
    }

    @GetMapping("/admin/users/{userId}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> getUserById(@PathVariable Long userId) {
        return ResponseEntity.ok(userRepository.findById(userId).orElseThrow(UserNotFoundException::new));
    }

    @PostMapping("/admin/edit/{userId}")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> editUserByAdmin(@Valid @RequestBody EditUserRequest request, @PathVariable Long userId) {
        return ResponseEntity.ok(authService.editUser(request.firstName(), request.lastName(), request.phone(),
                request.emailVerified(), request.password(), request.newPassword(), request.repeatPassword(), userId));
    }

    @DeleteMapping("/admin/delete")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> deleteUser(@RequestParam Long userId) {
        authService.deleteUser(userId);
        return ResponseEntity.ok().body(new MessageResponse("User deleted successfully!"));
    }

    @GetMapping("/user/{userId}/email-verified")
    @PreAuthorize("hasRole('ROLE_USER')")
    public ResponseEntity<Boolean> isUserEmailVerified(@PathVariable Long userId) {
        // Validate that the current user can only access their own email verification status
        Long currentUserId = Long.parseLong(SecurityContextHolder.getContext().getAuthentication().getPrincipal().toString());
        if (!currentUserId.equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: You can only view your own email verification status");
        }
        User user = userRepository.findById(userId).orElseThrow(UserNotFoundException::new);
        return ResponseEntity.ok(user.getEmailVerified());
    }

    @GetMapping("/admin/check")
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    public ResponseEntity<?> checkAdminStatus() {
        return ResponseEntity.ok(new MessageResponse("Admin access confirmed"));
    }
}
