package com.ibsu.auction_service.exceptions;

public class AuctionAlreadyEndedException extends RuntimeException {
    public AuctionAlreadyEndedException(String message) {
        super(message);
    }
}
