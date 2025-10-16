package com.ibsu.auth_service.service;

import com.ibsu.auth_service.dto.UserDTO;
import com.ibsu.auth_service.dto.response.JwtResponse;
import com.ibsu.auth_service.kafka.UserCreatedEventProducer;
import com.ibsu.auth_service.kafka.UserDeactivatedEventProducer;
import com.ibsu.auth_service.kafka.UserEditedEventProducer;
import com.ibsu.auth_service.model.RefreshToken;
import com.ibsu.auth_service.model.User;
import com.ibsu.auth_service.repository.UserRepository;
import com.ibsu.auth_service.security.ApplicationUser;
import com.ibsu.auth_service.security.jwt.JwtService;
import com.ibsu.auth_service.security.jwt.RefreshTokenService;
import com.ibsu.common.enums.RoleEnum;
import com.ibsu.common.event.UserCreatedEvent;
import com.ibsu.common.event.UserDeactivatedEvent;
import com.ibsu.common.event.UserEditedEvent;
import com.ibsu.common.exceptions.*;
import jakarta.transaction.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Optional;

@Service
public class AuthService {
    private static final Logger LOGGER = LoggerFactory.getLogger(AuthService.class);
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final RefreshTokenService refreshTokenService;
    private final PasswordEncoder passwordEncoder;
    private final UserCreatedEventProducer userCreatedEventProducer;
    private final UserDeactivatedEventProducer userDeactivatedEventProducer;
    private final UserEditedEventProducer userEditedEventProducer;

    public AuthService(UserRepository userRepository, AuthenticationManager authenticationManager, JwtService jwtService, RefreshTokenService refreshTokenService, PasswordEncoder passwordEncoder, UserCreatedEventProducer userCreatedEventProducer, UserDeactivatedEventProducer userDeactivatedEventProducer, UserEditedEventProducer userEditedEventProducer) {
        this.userRepository = userRepository;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.refreshTokenService = refreshTokenService;
        this.passwordEncoder = passwordEncoder;
        this.userCreatedEventProducer = userCreatedEventProducer;
        this.userDeactivatedEventProducer = userDeactivatedEventProducer;
        this.userEditedEventProducer = userEditedEventProducer;
    }

    @Transactional
    public JwtResponse register(String username, String password, String email, String phone, String firstName, String lastName) {
        // Validate input fields
        validateRegistrationFields(username, password, email, phone, firstName, lastName);
        
        if (userRepository.existsByUsername(username)) {
            LOGGER.error("User with this username already exists");
            throw new UserAlreadyExistsException();
        }
        if (userRepository.existsByEmail(email)) {
            LOGGER.error("User with this email already exists");
            throw new EmailAlreadyExistsException();
        }

        RoleEnum roleEnum = RoleEnum.USER;

        String hashedPassword = passwordEncoder.encode(password);

        User user = new User(username, hashedPassword, roleEnum, email, phone, firstName, lastName, true);

        User save = userRepository.save(user);

        UserCreatedEvent event = new UserCreatedEvent(
                save.getId(),
                save.getEmail(),
                save.getFirstName(),
                save.getLastName(),
                save.getPhone()
        );

        userCreatedEventProducer.sendUserCreatedEvent(event);

        JwtResponse response = authenticate(username, password, user);
        LOGGER.info("User registered successfully");
        return response;
    }

    @Transactional
    public JwtResponse login(String username, String password) {
        User user = userRepository.findByUsername(username).or(() -> userRepository.findByEmail(username))
                        .orElseThrow(UserNotFoundException::new);
        refreshTokenService.deleteByUserId(user.getId());
        if (user.getDeactivationDate() != null && user.getDeactivationDate().plusMonths(1).plusDays(10).isBefore(LocalDate.now())) {
            throw new UserIsInactiveException();
        }
        if (!user.getIsActive() && user.getDeactivationDate() == null) {
            throw new UserIsInactiveException();
        }
        return authenticate(user.getUsername(), password, user);
    }

    public void deactivateUser(Long userId) {
        User user = userRepository.findById(userId).orElseThrow(UserNotFoundException::new);
        user.setIsActive(false);
        user.setDeactivationDate(LocalDate.now());

        UserDeactivatedEvent event = new UserDeactivatedEvent(userId);
        userDeactivatedEventProducer.sendUserDeactivatedEvent(event);
        userRepository.save(user);
    }

    public void activateUser(Long userId) {
        User user = userRepository.findById(userId).orElseThrow(UserNotFoundException::new);
        user.setIsActive(true);
        user.setDeactivationDate(null);

        userRepository.save(user);
    }

    public UserDTO editUser(Optional<String> firstName, Optional<String> lastName, Optional<String> phone, Optional<Boolean> emailVerified,
                            Optional<String> password, Optional<String> newPassword, Optional<String> repeatPassword, Long userId) {
        User user = userRepository.findById(userId).orElseThrow(UserNotFoundException::new);

        firstName.ifPresent(user::setFirstName);
        lastName.ifPresent(user::setLastName);
        phone.ifPresent(user::setPhone);
        emailVerified.ifPresent(user::setEmailVerified);
        if (password.isPresent() && newPassword.isPresent() && repeatPassword.isPresent()) {
            changePassword(user, password.get(), newPassword.get(), repeatPassword.get());
        }
        if (firstName.isPresent() || lastName.isPresent()) {
            UserEditedEvent event = new UserEditedEvent(userId, firstName, lastName);
            userEditedEventProducer.sendUserEditedEvent(event);
        }
        return getUserDTO(userRepository.save(user));
    }

    public UserDTO getUser(Long userId) {
        return getUserDTO(userRepository.findById(userId).orElseThrow(UserNotFoundException::new));
    }

    private UserDTO getUserDTO(User user) {
        return new UserDTO(
                user.getUsername(),
                user.getEmail(),
                user.getPhone(),
                user.getFirstName(),
                user.getLastName()
        );
    }


    private void changePassword(User user, String currentPassword, String newPassword, String repeatNewPassword) {
        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new WrongPasswordException();
        }
        if (!newPassword.equals(repeatNewPassword)) {
            throw new WrongPasswordException();
        }
        user.setPassword(passwordEncoder.encode(newPassword));
    }

    private JwtResponse authenticate(String username, String password, User user) {
        Authentication authentication = authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(username, password));

        SecurityContextHolder.getContext().setAuthentication(authentication);

        ApplicationUser applicationUser = (ApplicationUser) authentication.getPrincipal();

        String jwt = jwtService.generateToken(applicationUser.getUsername(), user.getId(), user.getRole(), user.getEmailVerified());

        RefreshToken refreshToken = refreshTokenService.createRefreshToken(user.getUsername());

        if (user.getEmailVerified() == null) {
            user.setEmailVerified(false);
        }

        return new JwtResponse(jwt, refreshToken.getToken(), applicationUser.getId(),
                applicationUser.getUsername(),
                applicationUser.getAuthorities().stream().findFirst().get().toString(),
                user.getEmailVerified());
    }


    public void deleteUser(Long userId) {
        userRepository.deleteById(userId);
        UserDeactivatedEvent event = new UserDeactivatedEvent(userId);
        userDeactivatedEventProducer.sendUserDeactivatedEvent(event);
    }

    private void validateRegistrationFields(String username, String password, String email, String phone, String firstName, String lastName) {
        // Validate first name - only alphabetic characters
        if (firstName == null || firstName.trim().isEmpty()) {
            throw new InvalidFirstNameException("First name is required");
        }
        if (!firstName.matches("^[a-zA-Z\\s]+$")) {
            throw new InvalidFirstNameException("First name can only contain alphabetic characters");
        }

        // Validate last name - only alphabetic characters
        if (lastName == null || lastName.trim().isEmpty()) {
            throw new InvalidLastNameException("Last name is required");
        }
        if (!lastName.matches("^[a-zA-Z\\s]+$")) {
            throw new InvalidLastNameException("Last name can only contain alphabetic characters");
        }

        // Validate password - at least 8 characters with at least one letter and one number
        if (password == null || password.trim().isEmpty()) {
            throw new InvalidPasswordException("Password is required");
        }
        if (password.length() < 8) {
            throw new InvalidPasswordException("Password must be at least 8 characters long");
        }
        if (!password.matches("^(?=.*[a-zA-Z])(?=.*\\d).+$")) {
            throw new InvalidPasswordException("Password must contain at least one letter and one number");
        }

        // Validate phone - only '+' symbol and numbers
        if (phone == null || phone.trim().isEmpty()) {
            throw new InvalidPhoneException("Phone number is required");
        }
        if (!phone.matches("^\\+?[0-9]+$")) {
            throw new InvalidPhoneException("Phone number can only contain '+' symbol and numbers");
        }

        // Validate email format
        if (email == null || email.trim().isEmpty()) {
            throw new IllegalArgumentException("Email is required");
        }
        if (!email.matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$")) {
            throw new IllegalArgumentException("Invalid email format");
        }

        // Validate username
        if (username == null || username.trim().isEmpty()) {
            throw new IllegalArgumentException("Username is required");
        }
        if (username.length() < 3) {
            throw new IllegalArgumentException("Username must be at least 3 characters long");
        }
    }
}
