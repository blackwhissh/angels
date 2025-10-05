package com.ibsu.auction_service.exceptions;

public class AuctionCanNotBeDeletedException extends RuntimeException {
    public AuctionCanNotBeDeletedException(String message) {
        super(message);
    }
}
