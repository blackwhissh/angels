package com.ibsu.auction_service.exceptions;

public class AnotherBidWasPlacedException extends RuntimeException {
    public AnotherBidWasPlacedException(String message) {
        super(message);
    }
}
