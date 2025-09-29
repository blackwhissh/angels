package com.ibsu.auction_service.exceptions;

public class LowerBidException extends RuntimeException {
    public LowerBidException(String message) {
        super(message);
    }
}
