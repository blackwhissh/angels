package com.ibsu.common.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.server.ResponseStatusException;

import jakarta.servlet.http.HttpServletRequest;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * Global exception handler for secure error handling
 * Prevents information disclosure while providing appropriate error responses
 */
@ControllerAdvice
public class SecureExceptionHandler {
    
    private static final Logger logger = LoggerFactory.getLogger(SecureExceptionHandler.class);
    
    /**
     * Handle validation errors
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<SecureErrorResponse> handleValidationExceptions(
            MethodArgumentNotValidException ex, HttpServletRequest request) {
        
        Map<String, String> fieldErrors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach((error) -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            fieldErrors.put(fieldName, errorMessage);
        });
        
        SecureErrorResponse errorResponse = new SecureErrorResponse(
                HttpStatus.BAD_REQUEST.value(),
                "Validation Failed",
                "Request validation failed",
                request.getRequestURI()
        );
        errorResponse.setFieldErrors(fieldErrors);
        errorResponse.setTraceId(generateTraceId());
        
        logger.warn("Validation error for {}: {}", request.getRequestURI(), fieldErrors);
        
        return ResponseEntity.badRequest().body(errorResponse);
    }
    
    /**
     * Handle authentication errors
     */
    @ExceptionHandler({AuthenticationException.class, BadCredentialsException.class})
    public ResponseEntity<SecureErrorResponse> handleAuthenticationException(
            Exception ex, HttpServletRequest request) {
        
        SecureErrorResponse errorResponse = new SecureErrorResponse(
                HttpStatus.UNAUTHORIZED.value(),
                "Authentication Failed",
                "Invalid credentials",
                request.getRequestURI()
        );
        errorResponse.setTraceId(generateTraceId());
        
        logger.warn("Authentication failed for {}: {}", request.getRequestURI(), ex.getMessage());
        
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(errorResponse);
    }
    
    /**
     * Handle authorization errors
     */
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<SecureErrorResponse> handleAccessDeniedException(
            AccessDeniedException ex, HttpServletRequest request) {
        
        SecureErrorResponse errorResponse = new SecureErrorResponse(
                HttpStatus.FORBIDDEN.value(),
                "Access Denied",
                "Insufficient permissions",
                request.getRequestURI()
        );
        errorResponse.setTraceId(generateTraceId());
        
        logger.warn("Access denied for {}: {}", request.getRequestURI(), ex.getMessage());
        
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(errorResponse);
    }
    
    /**
     * Handle ResponseStatusException (custom status exceptions)
     */
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<SecureErrorResponse> handleResponseStatusException(
            ResponseStatusException ex, HttpServletRequest request) {
        
        SecureErrorResponse errorResponse = new SecureErrorResponse(
                ex.getStatusCode().value(),
                ex.getReason(),
                ex.getReason(),
                request.getRequestURI()
        );
        errorResponse.setTraceId(generateTraceId());
        
        logger.warn("Response status exception for {}: {}", request.getRequestURI(), ex.getReason());
        
        return ResponseEntity.status(ex.getStatusCode()).body(errorResponse);
    }
    
    /**
     * Handle IllegalArgumentException (business logic errors)
     */
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<SecureErrorResponse> handleIllegalArgumentException(
            IllegalArgumentException ex, HttpServletRequest request) {
        
        SecureErrorResponse errorResponse = new SecureErrorResponse(
                HttpStatus.BAD_REQUEST.value(),
                "Invalid Request",
                ex.getMessage(),
                request.getRequestURI()
        );
        errorResponse.setTraceId(generateTraceId());
        
        logger.warn("Illegal argument for {}: {}", request.getRequestURI(), ex.getMessage());
        
        return ResponseEntity.badRequest().body(errorResponse);
    }
    
    /**
     * Handle all other exceptions (generic error handling)
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<SecureErrorResponse> handleGenericException(
            Exception ex, HttpServletRequest request) {
        
        String traceId = generateTraceId();
        
        SecureErrorResponse errorResponse = new SecureErrorResponse(
                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                "Internal Server Error",
                "An unexpected error occurred. Please try again later.",
                request.getRequestURI()
        );
        errorResponse.setTraceId(traceId);
        
        // Log the full exception with trace ID for debugging
        logger.error("Unexpected error for {} [TraceId: {}]: {}", 
                request.getRequestURI(), traceId, ex.getMessage(), ex);
        
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
    }
    
    /**
     * Generate a unique trace ID for error tracking
     */
    private String generateTraceId() {
        return UUID.randomUUID().toString().substring(0, 8);
    }
}
