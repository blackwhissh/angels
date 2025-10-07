package com.ibsu.order_service.exception;

public class EmailNotVerifiedException extends RuntimeException {
    public EmailNotVerifiedException(String message) {
        super(message);
    }
    
    public EmailNotVerifiedException() {
        super("Email verification is required to place an order");
    }
}
