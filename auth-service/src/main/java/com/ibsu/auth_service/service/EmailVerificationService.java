package com.ibsu.auth_service.service;

import com.ibsu.auth_service.model.EmailVerificationToken;
import com.ibsu.auth_service.model.User;
import com.ibsu.auth_service.repository.EmailVerificationTokenRepository;
import com.ibsu.auth_service.repository.UserRepository;
import com.ibsu.auth_service.security.ApplicationUser;
import com.ibsu.common.exceptions.UserNotFoundException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
public class EmailVerificationService {
    private static final Logger LOGGER = LoggerFactory.getLogger(EmailVerificationService.class);

    private final UserRepository userRepository;
    private final EmailVerificationTokenRepository emailVerificationTokenRepository;
    private final EmailService emailService;

    public EmailVerificationService(UserRepository userRepository,
                                   EmailVerificationTokenRepository emailVerificationTokenRepository,
                                   EmailService emailService) {
        this.userRepository = userRepository;
        this.emailVerificationTokenRepository = emailVerificationTokenRepository;
        this.emailService = emailService;
    }

    @Transactional
    public void sendVerificationEmail(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(UserNotFoundException::new);

        LOGGER.info("Processing email verification request for user: {} (ID: {})", user.getUsername(), user.getId());

        // Check if user is already verified
        if (user.getEmailVerified()) {
            LOGGER.info("User {} is already verified", user.getUsername());
            throw new IllegalArgumentException("Email is already verified");
        }

        // Check if user has a recent verification request (within last 24 hours)
        Optional<EmailVerificationToken> existingToken = emailVerificationTokenRepository.findByUser(user);
        if (existingToken.isPresent()) {
            EmailVerificationToken token = existingToken.get();
            LocalDateTime twentyFourHoursAgo = LocalDateTime.now().minusHours(24);
            
            // Check if the existing token was created within the last 24 hours
            // If createdAt is null (old records), treat as expired and delete
            if (token.getCreatedAt() == null) {
                LOGGER.info("Found old token without createdAt for user: {}, deleting it", user.getUsername());
                emailVerificationTokenRepository.delete(token);
            } else if (token.getCreatedAt().isAfter(twentyFourHoursAgo)) {
                long hoursRemaining = java.time.Duration.between(LocalDateTime.now(), token.getCreatedAt().plusHours(24)).toHours();
                long minutesRemaining = java.time.Duration.between(LocalDateTime.now(), token.getCreatedAt().plusHours(24)).toMinutes() % 60;
                LOGGER.warn("Rate limit exceeded for user: {} - recent request made {} hours {} minutes ago", 
                    user.getUsername(), 24 - hoursRemaining, 60 - minutesRemaining);
                throw new IllegalArgumentException("Please wait " + hoursRemaining + " hours and " + minutesRemaining + " minutes before requesting another verification email");
            } else {
                // If token is older than 24 hours, delete it
                LOGGER.info("Deleting expired token for user: {}", user.getUsername());
                emailVerificationTokenRepository.delete(token);
            }
        }

        // Generate new verification token
        String verificationToken = UUID.randomUUID().toString();
        LocalDateTime expiryDate = LocalDateTime.now().plusDays(1); // Token expires in 24 hours

        EmailVerificationToken emailVerificationToken = new EmailVerificationToken(verificationToken, user, expiryDate);
        
        try {
            emailVerificationTokenRepository.save(emailVerificationToken);
            LOGGER.info("Created new verification token for user: {}", user.getUsername());
        } catch (Exception e) {
            LOGGER.error("Failed to save verification token for user: {} - {}", user.getUsername(), e.getMessage(), e);
            throw new RuntimeException("Failed to create verification token", e);
        }

        // Send email
        try {
            emailService.sendEmailVerificationEmail(user.getEmail(), verificationToken);
            LOGGER.info("Email verification email sent successfully for user: {}", user.getUsername());
        } catch (Exception e) {
            LOGGER.error("Failed to send verification email for user: {} - {}", user.getUsername(), e.getMessage(), e);
            throw new RuntimeException("Failed to send verification email", e);
        }
    }

    @Transactional
    public void verifyEmail(String token) {
        EmailVerificationToken verificationToken = emailVerificationTokenRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Invalid or expired verification token"));

        if (verificationToken.isExpired()) {
            emailVerificationTokenRepository.delete(verificationToken);
            throw new IllegalArgumentException("Verification token has expired");
        }

        if (verificationToken.isUsed()) {
            throw new IllegalArgumentException("Verification token has already been used");
        }

        User user = verificationToken.getUser();
        user.setEmailVerified(true);
        userRepository.save(user);

        // Mark token as used
        verificationToken.setUsed(true);
        emailVerificationTokenRepository.save(verificationToken);

        // Update SecurityContextHolder if the current user is the one verifying email
        try {
            Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            if (principal instanceof ApplicationUser) {
                ApplicationUser currentUser = (ApplicationUser) principal;
                if (currentUser.getId().equals(user.getId())) {
                    // Create new ApplicationUser with updated email verification status
                    ApplicationUser updatedUser = new ApplicationUser(
                            user.getId(),
                            user.getUsername(),
                            user.getPassword(),
                            Collections.singleton(new SimpleGrantedAuthority("ROLE_" + user.getRole())),
                            user.getEmailVerified()
                    );
                    
                    // Update the authentication in SecurityContextHolder
                    org.springframework.security.authentication.UsernamePasswordAuthenticationToken auth = 
                            new org.springframework.security.authentication.UsernamePasswordAuthenticationToken(
                                    updatedUser, updatedUser.getPassword(), updatedUser.getAuthorities());
                    SecurityContextHolder.getContext().setAuthentication(auth);
                    
                    LOGGER.info("SecurityContextHolder updated for user: {}", user.getUsername());
                }
            }
        } catch (Exception e) {
            LOGGER.warn("Failed to update SecurityContextHolder for user: {} - {}", user.getUsername(), e.getMessage());
        }

        LOGGER.info("Email verified successfully for user: {}", user.getUsername());
    }

    public boolean isUserEmailVerified(String email) {
        Optional<User> user = userRepository.findByEmail(email);
        return user.map(User::getEmailVerified).orElse(false);
    }
}
