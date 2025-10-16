package com.ibsu.order_service.exception;

import com.ibsu.common.exception.SecureErrorResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.context.request.WebRequest;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@ControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<SecureErrorResponse> handleValidationExceptions(MethodArgumentNotValidException ex, WebRequest request) {
        Map<String, String> fieldErrors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach((error) -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            fieldErrors.put(fieldName, errorMessage);
        });

        SecureErrorResponse response = new SecureErrorResponse(
                HttpStatus.BAD_REQUEST.value(),
                "Validation Failed",
                "Request validation failed",
                request.getDescription(false)
        );
        response.setFieldErrors(fieldErrors);
        response.setTraceId(generateTraceId());
        return ResponseEntity.badRequest().body(response);
    }

    @ExceptionHandler(EmailNotVerifiedException.class)
    public ResponseEntity<SecureErrorResponse> handleEmailNotVerifiedException(EmailNotVerifiedException e, WebRequest request) {
        SecureErrorResponse response = new SecureErrorResponse(
                HttpStatus.BAD_REQUEST.value(),
                "Email Not Verified",
                "Email verification is required to place an order",
                request.getDescription(false)
        );
        response.setTraceId(generateTraceId());
        return ResponseEntity.badRequest().body(response);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<SecureErrorResponse> handleIllegalArgumentException(IllegalArgumentException e, WebRequest request) {
        SecureErrorResponse response = new SecureErrorResponse(
                HttpStatus.BAD_REQUEST.value(),
                "Invalid Request",
                e.getMessage(),
                request.getDescription(false)
        );
        response.setTraceId(generateTraceId());
        return ResponseEntity.badRequest().body(response);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<SecureErrorResponse> handleGenericException(Exception e, WebRequest request) {
        String traceId = generateTraceId();
        
        SecureErrorResponse response = new SecureErrorResponse(
                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                "Internal Server Error",
                "An unexpected error occurred. Please try again later.",
                request.getDescription(false)
        );
        response.setTraceId(traceId);
        
        // Log the full exception with trace ID for debugging
        // Note: In production, you might want to use a proper logging framework
        System.err.println("Unexpected error for " + request.getDescription(false) + " [TraceId: " + traceId + "]: " + e.getMessage());
        e.printStackTrace();
        
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }

    private String generateTraceId() {
        return UUID.randomUUID().toString().substring(0, 8);
    }
}