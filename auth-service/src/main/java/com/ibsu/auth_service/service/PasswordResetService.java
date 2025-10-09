package com.ibsu.auth_service.service;

import com.ibsu.auth_service.model.PasswordResetToken;
import com.ibsu.auth_service.model.User;
import com.ibsu.auth_service.repository.PasswordResetTokenRepository;
import com.ibsu.auth_service.repository.UserRepository;
import com.ibsu.common.exceptions.UserNotFoundException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
public class PasswordResetService {
    private static final Logger LOGGER = LoggerFactory.getLogger(PasswordResetService.class);

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;

    public PasswordResetService(UserRepository userRepository,
                               PasswordResetTokenRepository passwordResetTokenRepository,
                               EmailService emailService,
                               PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.emailService = emailService;
        this.passwordEncoder = passwordEncoder;
        
        // Clean up any existing tokens without createdAt (migration cleanup)
        cleanupOldTokens();
    }
    
    private void cleanupOldTokens() {
        try {
            // This will be handled by the existing logic in requestPasswordReset
            LOGGER.info("PasswordResetService initialized, old token cleanup will happen on next request");
        } catch (Exception e) {
            LOGGER.warn("Error during token cleanup: {}", e.getMessage());
        }
    }

    @Transactional
    public void requestPasswordReset(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(UserNotFoundException::new);

        LOGGER.info("Processing password reset request for user: {} (ID: {})", user.getUsername(), user.getId());

        // Check if user has a recent password reset request (within last hour)
        Optional<PasswordResetToken> existingToken = passwordResetTokenRepository.findByUser(user);
        if (existingToken.isPresent()) {
            PasswordResetToken token = existingToken.get();
            LocalDateTime oneHourAgo = LocalDateTime.now().minusHours(1);
            
            // Check if the existing token was created within the last hour
            // If createdAt is null (old records), treat as expired and delete
            if (token.getCreatedAt() == null) {
                LOGGER.info("Found old token without createdAt for user: {}, deleting it", user.getUsername());
                passwordResetTokenRepository.delete(token);
            } else if (token.getCreatedAt().isAfter(oneHourAgo)) {
                long minutesRemaining = java.time.Duration.between(LocalDateTime.now(), token.getCreatedAt().plusHours(1)).toMinutes();
                LOGGER.warn("Rate limit exceeded for user: {} - recent request made {} minutes ago", 
                    user.getUsername(), 60 - minutesRemaining);
                throw new IllegalArgumentException("Please wait " + minutesRemaining + " minutes before requesting another password reset");
            } else {
                // If token is older than 1 hour, delete it
                LOGGER.info("Deleting expired token for user: {}", user.getUsername());
                passwordResetTokenRepository.delete(token);
            }
        }

        // Generate new reset token
        String resetToken = UUID.randomUUID().toString();
        LocalDateTime expiryDate = LocalDateTime.now().plusHours(1); // Token expires in 1 hour

        PasswordResetToken passwordResetToken = new PasswordResetToken(resetToken, user, expiryDate);
        
        try {
            // Use atomic delete-and-insert to prevent race conditions
            passwordResetTokenRepository.deleteByUser(user);
            passwordResetTokenRepository.save(passwordResetToken);
            LOGGER.info("Created new reset token for user: {}", user.getUsername());
        } catch (Exception e) {
            LOGGER.error("Failed to save reset token for user: {} - {}", user.getUsername(), e.getMessage(), e);
            throw new RuntimeException("Failed to create reset token", e);
        }

        // Send email
        try {
            emailService.sendPasswordResetEmail(user.getEmail(), resetToken);
            LOGGER.info("Password reset email sent successfully for user: {}", user.getUsername());
        } catch (Exception e) {
            LOGGER.error("Failed to send password reset email for user: {} - {}", user.getUsername(), e.getMessage(), e);
            throw new RuntimeException("Failed to send password reset email", e);
        }
    }

    @Transactional
    public void resetPassword(String token, String newPassword) {
        PasswordResetToken resetToken = passwordResetTokenRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Invalid or expired reset token"));

        if (resetToken.isExpired()) {
            passwordResetTokenRepository.delete(resetToken);
            throw new IllegalArgumentException("Reset token has expired");
        }

        if (resetToken.isUsed()) {
            throw new IllegalArgumentException("Reset token has already been used");
        }

        User user = resetToken.getUser();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        // Mark token as used
        resetToken.setUsed(true);
        passwordResetTokenRepository.save(resetToken);

        LOGGER.info("Password reset successfully for user: {}", user.getUsername());
    }

    public boolean isTokenValid(String token) {
        try {
            PasswordResetToken resetToken = passwordResetTokenRepository.findByToken(token)
                    .orElse(null);

            return resetToken != null && !resetToken.isExpired() && !resetToken.isUsed();
        } catch (Exception e) {
            LOGGER.error("Error validating reset token", e);
            return false;
        }
    }
}
