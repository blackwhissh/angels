package com.ibsu.auction_service.exceptions;

public class BidIncrementMismatchException extends RuntimeException {
    public BidIncrementMismatchException(String message) {
        super(message);
    }
}
