package com.ibsu.auction_service.exceptions;

public class AuctionInactiveException extends RuntimeException {
    public AuctionInactiveException(String message) {
        super(message);
    }
}
