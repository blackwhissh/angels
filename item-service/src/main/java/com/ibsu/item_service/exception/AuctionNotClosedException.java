package com.ibsu.item_service.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.CONFLICT)
public class AuctionNotClosedException extends RuntimeException {
    public AuctionNotClosedException(Long itemId, String auctionStatus) {
        super("Cannot delete item " + itemId + ": Item has an auction that is not closed. Current auction status: " + auctionStatus);
    }
}


