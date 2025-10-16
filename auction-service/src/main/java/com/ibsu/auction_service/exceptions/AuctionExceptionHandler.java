package com.ibsu.auction_service.exceptions;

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
public class AuctionExceptionHandler {
    
    @ExceptionHandler(AuctionAlreadyExistsException.class)
    public ResponseEntity<SecureErrorResponse> handleAuctionAlreadyExistsException(AuctionAlreadyExistsException e, WebRequest request) {
        SecureErrorResponse response = new SecureErrorResponse(
                HttpStatus.BAD_REQUEST.value(),
                "Auction Already Exists",
                "An auction already exists for this item",
                request.getDescription(false)
        );
        response.setTraceId(generateTraceId());
        return ResponseEntity.badRequest().body(response);
    }

    @ExceptionHandler(AuctionNotFoundException.class)
    public ResponseEntity<SecureErrorResponse> handleAuctionNotFoundException(AuctionNotFoundException e, WebRequest request) {
        SecureErrorResponse response = new SecureErrorResponse(
                HttpStatus.NOT_FOUND.value(),
                "Auction Not Found",
                "The requested auction was not found",
                request.getDescription(false)
        );
        response.setTraceId(generateTraceId());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }

    @ExceptionHandler(WrongTimesException.class)
    public ResponseEntity<SecureErrorResponse> handleWrongTimesException(WrongTimesException e, WebRequest request) {
        SecureErrorResponse response = new SecureErrorResponse(
                HttpStatus.BAD_REQUEST.value(),
                "Invalid Time Configuration",
                "Start time must be before end time",
                request.getDescription(false)
        );
        response.setTraceId(generateTraceId());
        return ResponseEntity.badRequest().body(response);
    }

    @ExceptionHandler(AuctionInactiveException.class)
    public ResponseEntity<SecureErrorResponse> handleAuctionInactiveException(AuctionInactiveException e, WebRequest request) {
        SecureErrorResponse response = new SecureErrorResponse(
                HttpStatus.BAD_REQUEST.value(),
                "Auction Inactive",
                "This auction is not currently active",
                request.getDescription(false)
        );
        response.setTraceId(generateTraceId());
        return ResponseEntity.badRequest().body(response);
    }

    @ExceptionHandler(AuctionAlreadyEndedException.class)
    public ResponseEntity<SecureErrorResponse> handleAuctionAlreadyEndedException(AuctionAlreadyEndedException e, WebRequest request) {
        SecureErrorResponse response = new SecureErrorResponse(
                HttpStatus.BAD_REQUEST.value(),
                "Auction Ended",
                "This auction has already ended",
                request.getDescription(false)
        );
        response.setTraceId(generateTraceId());
        return ResponseEntity.badRequest().body(response);
    }

    @ExceptionHandler(LowerBidException.class)
    public ResponseEntity<SecureErrorResponse> handleLowerBidException(LowerBidException e, WebRequest request) {
        SecureErrorResponse response = new SecureErrorResponse(
                HttpStatus.BAD_REQUEST.value(),
                "Bid Too Low",
                "Your bid must be higher than the current highest bid",
                request.getDescription(false)
        );
        response.setTraceId(generateTraceId());
        return ResponseEntity.badRequest().body(response);
    }

    @ExceptionHandler(BidIncrementMismatchException.class)
    public ResponseEntity<SecureErrorResponse> handleBidIncrementMismatchException(BidIncrementMismatchException e, WebRequest request) {
        SecureErrorResponse response = new SecureErrorResponse(
                HttpStatus.BAD_REQUEST.value(),
                "Invalid Bid Increment",
                "Your bid must be a multiple of the bid increment",
                request.getDescription(false)
        );
        response.setTraceId(generateTraceId());
        return ResponseEntity.badRequest().body(response);
    }

    @ExceptionHandler(AnotherBidWasPlacedException.class)
    public ResponseEntity<SecureErrorResponse> handleAnotherBidWasPlacedException(AnotherBidWasPlacedException e, WebRequest request) {
        SecureErrorResponse response = new SecureErrorResponse(
                HttpStatus.CONFLICT.value(),
                "Bid Conflict",
                "Another bid was placed just before yours. Please try again.",
                request.getDescription(false)
        );
        response.setTraceId(generateTraceId());
        return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
    }

    @ExceptionHandler(AuctionCanNotBeDeletedException.class)
    public ResponseEntity<SecureErrorResponse> handleAuctionCanNotBeDeletedException(AuctionCanNotBeDeletedException e, WebRequest request) {
        SecureErrorResponse response = new SecureErrorResponse(
                HttpStatus.BAD_REQUEST.value(),
                "Cannot Delete Auction",
                "This auction cannot be deleted as it has already been finalized",
                request.getDescription(false)
        );
        response.setTraceId(generateTraceId());
        return ResponseEntity.badRequest().body(response);
    }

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

    private String generateTraceId() {
        return UUID.randomUUID().toString().substring(0, 8);
    }
}